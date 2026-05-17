import os
import sys
import json
import cv2
import numpy as np

def preprocess(input_path, output_path, settings):
    """
    Apply professional CV preprocessing filters to extract clean Kolam outlines.
    """
    if not os.path.exists(input_path):
        return {"success": False, "error": f"Input image not found: {input_path}"}

    # Load image in grayscale or BGR
    img = cv2.imread(input_path)
    if img is None:
        return {"success": False, "error": "Failed to decode image"}

    # Settings extraction
    auto_resize = settings.get("autoResize", True)
    target_size = settings.get("targetSize", 1024)
    noise_reduction = settings.get("noiseReduction", True)
    blur_strength = settings.get("blurStrength", 5)
    color_conversion = settings.get("colorConversion", True)
    target_color_space = settings.get("targetColorSpace", "HSV")
    normalize = settings.get("normalize", True)
    enhance_contrast = settings.get("enhanceContrast", False)
    contrast_level = settings.get("contrastLevel", 1.2)

    # 1. Resize if enabled
    h, w = img.shape[:2]
    if auto_resize and max(h, w) > target_size:
        scale = target_size / max(h, w)
        img = cv2.resize(img, (int(w * scale), int(h * scale)), interpolation=cv2.INTER_AREA)

    # Convert to grayscale for edge extraction
    gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)

    # 2. Contrast Enhancement
    if enhance_contrast:
        # Apply CLAHE (Contrast Limited Adaptive Histogram Equalization)
        clahe = cv2.createCLAHE(clipLimit=contrast_level, tileGridSize=(8, 8))
        gray = clahe.apply(gray)

    # 3. Noise Reduction (Gaussian Blur)
    if noise_reduction:
        # Blur strength must be odd
        ksize = int(blur_strength)
        if ksize % 2 == 0:
            ksize += 1
        gray = cv2.GaussianBlur(gray, (ksize, ksize), 0)

    # 4. Adaptive Thresholding Binarization & Skew outline extraction
    # We want a high-fidelity edge map showing the exact traditional drawing
    binarized = cv2.adaptiveThreshold(
        gray, 255, cv2.ADAPTIVE_THRESH_GAUSSIAN_C,
        cv2.THRESH_BINARY_INV, 11, 2
    )

    # Clean small artifacts with Morphological Closing
    kernel = np.ones((3, 3), np.uint8)
    binarized = cv2.morphologyEx(binarized, cv2.MORPH_CLOSE, kernel)

    # Create a clean white-background drawing with dark strokes for beautiful display
    final_output = cv2.bitwise_not(binarized)

    # Ensure output directory exists
    os.makedirs(os.path.dirname(output_path), exist_ok=True)

    # Save to path
    cv2.imwrite(output_path, final_output)

    return {
        "success": True,
        "width": final_output.shape[1],
        "height": final_output.shape[0],
        "message": "Edge binarization and alignment completed."
    }

if __name__ == "__main__":
    if len(sys.argv) < 4:
        print(json.dumps({"success": False, "error": "Insufficient arguments"}))
        sys.exit(1)

    in_path = sys.argv[1]
    out_path = sys.argv[2]
    try:
        sett = json.loads(sys.argv[3])
    except:
        sett = {}

    res = preprocess(in_path, out_path, sett)
    print(json.dumps(res))
