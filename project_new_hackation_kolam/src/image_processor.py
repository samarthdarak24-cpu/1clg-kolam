"""
Image Processing Module with multiple method options
Methods can be selected by the user at runtime
"""

import io
from typing import Tuple, Dict, List, Optional
from enum import Enum

import numpy as np
import cv2
from PIL import Image


class EdgeDetectionMethod(Enum):
    """Edge detection methods"""
    CANNY = "canny"
    SOBEL = "sobel"
    LAPLACIAN = "laplacian"
    HARRIS = "harris"
    SHI_TOMASI = "shi_tomasi"


class SkeletonMethod(Enum):
    """Skeletonization methods"""
    ZHANG_SUEN = "zhang_suen"
    MORPHOLOGICAL = "morphological"
    SCIKIT_IMAGE = "scikit_image"


class DotDetectionMethod(Enum):
    """Dot/curve detection methods"""
    HOUGH_TRANSFORM = "hough_transform"
    CONTOUR_DETECTION = "contour_detection"
    BLOB_DETECTION = "blob_detection"
    TEMPLATE_MATCHING = "template_matching"


def load_image(image_bytes: bytes, format_hint: str = "auto") -> np.ndarray:
    """
    Load image from bytes and convert to BGR for OpenCV processing
    
    Args:
        image_bytes: Raw image bytes
        format_hint: Format hint ('auto', 'png', 'jpg', 'jpeg', 'bmp', 'svg')
    
    Returns:
        Image as numpy array in BGR format
    """
    img = Image.open(io.BytesIO(image_bytes)).convert("RGB")
    return cv2.cvtColor(np.array(img), cv2.COLOR_RGB2BGR)


def detect_edges(image_bgr: np.ndarray, method: str = "canny", **params) -> np.ndarray:
    """
    Detect edges using various methods
    
    Args:
        image_bgr: Input image in BGR format
        method: Edge detection method ('canny', 'sobel', 'laplacian', 'harris', 'shi_tomasi')
        **params: Method-specific parameters
    
    Returns:
        Binary edge map
    """
    gray = cv2.cvtColor(image_bgr, cv2.COLOR_BGR2GRAY)
    
    if method == EdgeDetectionMethod.CANNY.value:
        threshold1 = params.get('threshold1', 50)
        threshold2 = params.get('threshold2', 150)
        edges = cv2.Canny(gray, threshold1, threshold2)
        
    elif method == EdgeDetectionMethod.SOBEL.value:
        # Sobel edge detection
        sobelx = cv2.Sobel(gray, cv2.CV_64F, 1, 0, ksize=params.get('ksize', 3))
        sobely = cv2.Sobel(gray, cv2.CV_64F, 0, 1, ksize=params.get('ksize', 3))
        magnitude = np.sqrt(sobelx**2 + sobely**2)
        edges = np.uint8(magnitude > params.get('threshold', 50))
        
    elif method == EdgeDetectionMethod.LAPLACIAN.value:
        # Laplacian edge detection
        laplacian = cv2.Laplacian(gray, cv2.CV_64F, ksize=params.get('ksize', 3))
        edges = np.uint8(np.absolute(laplacian) > params.get('threshold', 30))
        
    elif method == EdgeDetectionMethod.HARRIS.value:
        # Harris corner detection
        gray_float = np.float32(gray)
        corners = cv2.cornerHarris(gray_float, blockSize=2, ksize=3, k=params.get('k', 0.04))
        corners = cv2.dilate(corners, None)
        edges = np.uint8(corners > params.get('threshold', 0.01) * corners.max())
        
    elif method == EdgeDetectionMethod.SHI_TOMASI.value:
        # Shi-Tomasi corner detection
        max_corners = params.get('max_corners', 100)
        quality_level = params.get('quality_level', 0.01)
        min_distance = params.get('min_distance', 10)
        corners = cv2.goodFeaturesToTrack(gray, max_corners, quality_level, min_distance)
        edges = np.zeros_like(gray)
        if corners is not None:
            for corner in corners:
                x, y = corner.ravel()
                cv2.circle(edges, (int(x), int(y)), 3, 255, -1)
    else:
        # Default to Canny
        edges = cv2.Canny(gray, 50, 150)
    
    return edges


def skeletonize_image(binary_img: np.ndarray, method: str = "scikit_image") -> np.ndarray:
    """
    Skeletonize a binary image using various methods
    
    Args:
        binary_img: Binary input image
        method: Skeletonization method ('zhang_suen', 'morphological', 'scikit_image')
    
    Returns:
        Skeletonized image
    """
    if method == SkeletonMethod.ZHANG_SUEN.value:
        from skimage.morphology import skeletonize
        skeleton = skeletonize(binary_img > 0).astype(np.uint8) * 255
        
    elif method == SkeletonMethod.MORPHOLOGICAL.value:
        # Morphological skeletonization
        skeleton = np.zeros_like(binary_img)
        element = cv2.getStructuringElement(cv2.MORPH_CROSS, (3, 3))
        temp = binary_img.copy()
        
        while True:
            eroded = cv2.erode(temp, element)
            temp_opened = cv2.dilate(eroded, element)
            temp_sub = cv2.subtract(temp, temp_opened)
            skeleton = cv2.bitwise_or(skeleton, temp_sub)
            temp = eroded.copy()
            
            if cv2.countNonZero(temp) == 0:
                break
                
    elif method == SkeletonMethod.SCIKIT_IMAGE.value:
        from skimage.morphology import skeletonize
        skeleton = skeletonize(binary_img > 0).astype(np.uint8) * 255
    else:
        from skimage.morphology import skeletonize
        skeleton = skeletonize(binary_img > 0).astype(np.uint8) * 255
    
    return skeleton


def preprocess_image(image_bgr: np.ndarray, method: str = "default") -> np.ndarray:
    """
    Preprocess image for better analysis
    
    Args:
        image_bgr: Input image in BGR format
        method: Preprocessing method
    
    Returns:
        Preprocessed image
    """
    if method == "bilateral":
        # Bilateral filter preserves edges while reducing noise
        return cv2.bilateralFilter(image_bgr, 9, 75, 75)
    elif method == "gaussian":
        return cv2.GaussianBlur(image_bgr, (5, 5), 0)
    elif method == "median":
        return cv2.medianBlur(image_bgr, 5)
    elif method == "clahe":
        # Contrast Limited Adaptive Histogram Equalization
        lab = cv2.cvtColor(image_bgr, cv2.COLOR_BGR2LAB)
        l, a, b = cv2.split(lab)
        clahe = cv2.createCLAHE(clipLimit=3.0, tileGridSize=(8, 8))
        l = clahe.apply(l)
        lab = cv2.merge((l, a, b))
        return cv2.cvtColor(lab, cv2.COLOR_LAB2BGR)
    else:
        # Default: bilateral filter
        return cv2.bilateralFilter(image_bgr, 9, 75, 75)


def detect_dots(image_bgr: np.ndarray, method: str = "hough_transform", **params) -> List[Tuple[int, int]]:
    """
    Detect dots in the image using various methods
    
    Args:
        image_bgr: Input image in BGR format
        method: Detection method ('hough_transform', 'contour_detection', 'blob_detection')
        **params: Method-specific parameters
    
    Returns:
        List of (x, y) dot coordinates
    """
    gray = cv2.cvtColor(image_bgr, cv2.COLOR_BGR2GRAY)
    dots = []
    
    if method == DotDetectionMethod.HOUGH_TRANSFORM.value:
        min_dist = params.get('min_dist', 10)
        param1 = params.get('param1', 100)
        param2 = params.get('param2', 30)
        min_radius = params.get('min_radius', 2)
        max_radius = params.get('max_radius', 20)
        
        circles = cv2.HoughCircles(
            gray,
            cv2.HOUGH_GRADIENT,
            dp=1.0,
            minDist=min_dist,
            param1=param1,
            param2=param2,
            minRadius=min_radius,
            maxRadius=max_radius,
        )
        
        if circles is not None:
            for x, y, r in np.uint16(np.around(circles))[0, :]:
                dots.append((int(x), int(y)))
                
    elif method == DotDetectionMethod.CONTOUR_DETECTION.value:
        min_area = params.get('min_area', 10)
        max_area = params.get('max_area', 5000)
        
        # Threshold the image
        _, thresh = cv2.threshold(gray, 0, 255, cv2.THRESH_BINARY + cv2.THRESH_OTSU)
        contours, _ = cv2.findContours(thresh, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
        
        for cnt in contours:
            area = cv2.contourArea(cnt)
            if min_area <= area <= max_area:
                M = cv2.moments(cnt)
                if M["m00"] != 0:
                    cx = int(M["m10"] / M["m00"])
                    cy = int(M["m01"] / M["m00"])
                    dots.append((cx, cy))
                    
    elif method == DotDetectionMethod.BLOB_DETECTION.value:
        from skimage.feature import blob_log
        
        min_sigma = params.get('min_sigma', 1)
        max_sigma = params.get('max_sigma', 20)
        num_sigma = params.get('num_sigma', 10)
        threshold = params.get('threshold', 0.1)
        
        blobs = blob_log(gray, min_sigma=min_sigma, max_sigma=max_sigma, 
                        num_sigma=num_sigma, threshold=threshold)
        
        for blob in blobs:
            y, x, sigma = blob
            dots.append((int(x), int(y)))
    
    return dots


def detect_lines(image_bgr: np.ndarray, method: str = "hough", **params) -> List:
    """
    Detect lines in the image
    
    Args:
        image_bgr: Input image in BGR format
        method: Detection method
        **params: Method-specific parameters
    
    Returns:
        List of detected lines
    """
    gray = cv2.cvtColor(image_bgr, cv2.COLOR_BGR2GRAY)
    
    # Apply edge detection first
    edges = detect_edges(gray, method="canny", 
                        threshold1=params.get('canny_threshold1', 50),
                        threshold2=params.get('canny_threshold2', 150))
    
    lines = []
    
    if method == "hough":
        rho = params.get('rho', 1)
        theta = np.pi / 180
        threshold = params.get('threshold', 100)
        min_line_length = params.get('min_line_length', 50)
        max_line_gap = params.get('max_line_gap', 10)
        
        detected_lines = cv2.HoughLinesP(edges, rho, theta, threshold,
                                         minLineLength=min_line_length,
                                         maxLineGap=max_line_gap)
        
        if detected_lines is not None:
            for line in detected_lines:
                x1, y1, x2, y2 = line[0]
                lines.append({
                    'points': [(x1, y1), (x2, y2)],
                    'length': np.hypot(x2-x1, y2-y1)
                })
    
    return lines

