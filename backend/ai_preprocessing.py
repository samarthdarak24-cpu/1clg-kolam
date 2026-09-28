"""
KOLAM AI STUDIO - Image Preprocessing Module
Complete implementation with all subfeatures
"""

import cv2
import numpy as np
from typing import Dict, Tuple, Optional, List
from dataclasses import dataclass
import logging
from pathlib import Path

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


@dataclass
class PreprocessingResult:
    """Result container for preprocessing operations"""
    success: bool
    image: Optional[np.ndarray]
    metadata: Dict
    error: Optional[str] = None


class ImagePreprocessor:
    """Complete image preprocessing pipeline for Kolam images"""
    
    def __init__(self, config: Optional[Dict] = None):
        self.config = config or {}
        self.max_dimension = self.config.get('max_dimension', 2048)
        self.thumbnail_size = self.config.get('thumbnail_size', 256)
        
    def validate_image(self, image_path: str) -> PreprocessingResult:
        """
        Validate uploaded image
        - Check file exists
        - Check file size
        - Check image format
        - Check dimensions
        """
        try:
            path = Path(image_path)
            
            # Check file exists
            if not path.exists():
                return PreprocessingResult(
                    success=False,
                    image=None,
                    metadata={},
                    error="File does not exist"
                )
            
            # Check file size (max 10MB)
            file_size = path.stat().st_size
            if file_size > 10 * 1024 * 1024:
                return PreprocessingResult(
                    success=False,
                    image=None,
                    metadata={'file_size': file_size},
                    error="File size exceeds 10MB limit"
                )

            
            # Read image
            image = cv2.imread(str(path))
            if image is None:
                return PreprocessingResult(
                    success=False,
                    image=None,
                    metadata={},
                    error="Invalid image format"
                )
            
            # Get dimensions
            height, width = image.shape[:2]
            
            # Check minimum dimensions
            if width < 100 or height < 100:
                return PreprocessingResult(
                    success=False,
                    image=None,
                    metadata={'width': width, 'height': height},
                    error="Image dimensions too small (minimum 100x100)"
                )
            
            metadata = {
                'width': width,
                'height': height,
                'channels': image.shape[2] if len(image.shape) == 3 else 1,
                'file_size': file_size,
                'format': path.suffix.lower()
            }
            
            logger.info(f"Image validated: {metadata}")
            return PreprocessingResult(
                success=True,
                image=image,
                metadata=metadata
            )
            
        except Exception as e:
            logger.error(f"Validation error: {str(e)}")
            return PreprocessingResult(
                success=False,
                image=None,
                metadata={},
                error=str(e)
            )

    
    def remove_noise(self, image: np.ndarray, method: str = 'bilateral') -> np.ndarray:
        """
        Remove noise from image using various methods
        Methods: bilateral, gaussian, median, nlm
        """
        if method == 'bilateral':
            # Bilateral filter preserves edges
            return cv2.bilateralFilter(image, 9, 75, 75)
        elif method == 'gaussian':
            return cv2.GaussianBlur(image, (5, 5), 0)
        elif method == 'median':
            return cv2.medianBlur(image, 5)
        elif method == 'nlm':
            # Non-local means denoising
            if len(image.shape) == 3:
                return cv2.fastNlMeansDenoisingColored(image, None, 10, 10, 7, 21)
            else:
                return cv2.fastNlMeansDenoising(image, None, 10, 7, 21)
        else:
            return image
    
    def apply_thresholding(self, image: np.ndarray, method: str = 'otsu') -> np.ndarray:
        """
        Apply thresholding to create binary image
        Methods: otsu, adaptive_mean, adaptive_gaussian, binary
        """
        # Convert to grayscale if needed
        if len(image.shape) == 3:
            gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)
        else:
            gray = image.copy()
        
        if method == 'otsu':
            _, binary = cv2.threshold(gray, 0, 255, cv2.THRESH_BINARY + cv2.THRESH_OTSU)
        elif method == 'adaptive_mean':
            binary = cv2.adaptiveThreshold(gray, 255, cv2.ADAPTIVE_THRESH_MEAN_C,
                                          cv2.THRESH_BINARY, 11, 2)
        elif method == 'adaptive_gaussian':
            binary = cv2.adaptiveThreshold(gray, 255, cv2.ADAPTIVE_THRESH_GAUSSIAN_C,
                                          cv2.THRESH_BINARY, 11, 2)
        elif method == 'binary':
            _, binary = cv2.threshold(gray, 127, 255, cv2.THRESH_BINARY)
        else:
            binary = gray
        
        return binary

    
    def remove_background(self, image: np.ndarray) -> np.ndarray:
        """
        Remove background using GrabCut algorithm
        """
        mask = np.zeros(image.shape[:2], np.uint8)
        bgd_model = np.zeros((1, 65), np.float64)
        fgd_model = np.zeros((1, 65), np.float64)
        
        # Define rectangle around the foreground
        height, width = image.shape[:2]
        rect = (10, 10, width-10, height-10)
        
        # Apply GrabCut
        cv2.grabCut(image, mask, rect, bgd_model, fgd_model, 5, cv2.GC_INIT_WITH_RECT)
        
        # Create mask where sure and likely foreground are set to 1
        mask2 = np.where((mask == 2) | (mask == 0), 0, 1).astype('uint8')
        
        # Apply mask to image
        result = image * mask2[:, :, np.newaxis]
        
        return result
    
    def enhance_image(self, image: np.ndarray) -> np.ndarray:
        """
        Enhance image using CLAHE (Contrast Limited Adaptive Histogram Equalization)
        """
        if len(image.shape) == 3:
            # Convert to LAB color space
            lab = cv2.cvtColor(image, cv2.COLOR_BGR2LAB)
            l, a, b = cv2.split(lab)
            
            # Apply CLAHE to L channel
            clahe = cv2.createCLAHE(clipLimit=3.0, tileGridSize=(8, 8))
            l = clahe.apply(l)
            
            # Merge channels
            enhanced_lab = cv2.merge([l, a, b])
            enhanced = cv2.cvtColor(enhanced_lab, cv2.COLOR_LAB2BGR)
        else:
            clahe = cv2.createCLAHE(clipLimit=3.0, tileGridSize=(8, 8))
            enhanced = clahe.apply(image)
        
        return enhanced

    
    def adjust_contrast(self, image: np.ndarray, alpha: float = 1.5, beta: int = 0) -> np.ndarray:
        """
        Adjust contrast and brightness
        alpha: contrast control (1.0-3.0)
        beta: brightness control (0-100)
        """
        adjusted = cv2.convertScaleAbs(image, alpha=alpha, beta=beta)
        return adjusted
    
    def detect_edges(self, image: np.ndarray, method: str = 'canny') -> np.ndarray:
        """
        Detect edges using various methods
        Methods: canny, sobel, laplacian, scharr
        """
        # Convert to grayscale if needed
        if len(image.shape) == 3:
            gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)
        else:
            gray = image.copy()
        
        if method == 'canny':
            edges = cv2.Canny(gray, 50, 150)
        elif method == 'sobel':
            sobelx = cv2.Sobel(gray, cv2.CV_64F, 1, 0, ksize=3)
            sobely = cv2.Sobel(gray, cv2.CV_64F, 0, 1, ksize=3)
            edges = np.sqrt(sobelx**2 + sobely**2)
            edges = np.uint8(edges / edges.max() * 255)
        elif method == 'laplacian':
            edges = cv2.Laplacian(gray, cv2.CV_64F)
            edges = np.uint8(np.absolute(edges))
        elif method == 'scharr':
            scharrx = cv2.Scharr(gray, cv2.CV_64F, 1, 0)
            scharry = cv2.Scharr(gray, cv2.CV_64F, 0, 1)
            edges = np.sqrt(scharrx**2 + scharry**2)
            edges = np.uint8(edges / edges.max() * 255)
        else:
            edges = gray
        
        return edges

    
    def skeletonize(self, image: np.ndarray) -> np.ndarray:
        """
        Apply skeletonization using Zhang-Suen algorithm
        """
        # Convert to binary if needed
        if len(image.shape) == 3:
            gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)
        else:
            gray = image.copy()
        
        _, binary = cv2.threshold(gray, 127, 255, cv2.THRESH_BINARY)
        
        # Invert if needed (skeleton works on white foreground)
        if np.mean(binary) > 127:
            binary = cv2.bitwise_not(binary)
        
        # Apply thinning
        skeleton = cv2.ximgproc.thinning(binary, thinningType=cv2.ximgproc.THINNING_ZHANGSUEN)
        
        return skeleton
    
    def auto_crop(self, image: np.ndarray, padding: int = 10) -> np.ndarray:
        """
        Automatically crop image to content with padding
        """
        # Convert to grayscale
        if len(image.shape) == 3:
            gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)
        else:
            gray = image.copy()
        
        # Threshold
        _, binary = cv2.threshold(gray, 0, 255, cv2.THRESH_BINARY + cv2.THRESH_OTSU)
        
        # Find contours
        contours, _ = cv2.findContours(binary, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
        
        if not contours:
            return image
        
        # Get bounding box of all contours
        x_min, y_min = image.shape[1], image.shape[0]
        x_max, y_max = 0, 0
        
        for contour in contours:
            x, y, w, h = cv2.boundingRect(contour)
            x_min = min(x_min, x)
            y_min = min(y_min, y)
            x_max = max(x_max, x + w)
            y_max = max(y_max, y + h)
        
        # Add padding
        x_min = max(0, x_min - padding)
        y_min = max(0, y_min - padding)
        x_max = min(image.shape[1], x_max + padding)
        y_max = min(image.shape[0], y_max + padding)
        
        # Crop
        cropped = image[y_min:y_max, x_min:x_max]
        
        return cropped

    
    def isolate_dots(self, image: np.ndarray) -> Tuple[np.ndarray, List[Tuple[int, int]]]:
        """
        Isolate dots (pulli) from the image
        Returns: (dot_image, dot_coordinates)
        """
        # Convert to grayscale
        if len(image.shape) == 3:
            gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)
        else:
            gray = image.copy()
        
        # Apply Gaussian blur
        blurred = cv2.GaussianBlur(gray, (5, 5), 0)
        
        # Detect circles using Hough Circle Transform
        circles = cv2.HoughCircles(
            blurred,
            cv2.HOUGH_GRADIENT,
            dp=1,
            minDist=20,
            param1=50,
            param2=30,
            minRadius=3,
            maxRadius=15
        )
        
        dot_coordinates = []
        dot_image = np.zeros_like(gray)
        
        if circles is not None:
            circles = np.uint16(np.around(circles))
            for circle in circles[0, :]:
                x, y, r = circle
                dot_coordinates.append((int(x), int(y)))
                cv2.circle(dot_image, (x, y), r, 255, -1)
        
        return dot_image, dot_coordinates
    
    def process_pipeline(self, image_path: str, operations: List[str]) -> Dict:
        """
        Run complete preprocessing pipeline
        operations: list of operations to perform in order
        """
        # Validate image
        result = self.validate_image(image_path)
        if not result.success:
            return {'success': False, 'error': result.error}
        
        image = result.image
        processed_images = {'original': image.copy()}
        metadata = result.metadata.copy()
        
        try:
            for operation in operations:
                if operation == 'noise_removal':
                    image = self.remove_noise(image)
                    processed_images['noise_removed'] = image.copy()
                
                elif operation == 'thresholding':
                    image = self.apply_thresholding(image)
                    processed_images['thresholded'] = image.copy()
                
                elif operation == 'background_removal':
                    image = self.remove_background(image)
                    processed_images['background_removed'] = image.copy()

                
                elif operation == 'enhancement':
                    image = self.enhance_image(image)
                    processed_images['enhanced'] = image.copy()
                
                elif operation == 'contrast_adjustment':
                    image = self.adjust_contrast(image)
                    processed_images['contrast_adjusted'] = image.copy()
                
                elif operation == 'edge_detection':
                    edges = self.detect_edges(image)
                    processed_images['edges'] = edges.copy()
                
                elif operation == 'skeletonization':
                    skeleton = self.skeletonize(image)
                    processed_images['skeleton'] = skeleton.copy()
                
                elif operation == 'auto_crop':
                    image = self.auto_crop(image)
                    processed_images['cropped'] = image.copy()
                
                elif operation == 'dot_isolation':
                    dot_image, dot_coords = self.isolate_dots(image)
                    processed_images['dots'] = dot_image.copy()
                    metadata['dot_coordinates'] = dot_coords
                    metadata['dot_count'] = len(dot_coords)
            
            metadata['operations_performed'] = operations
            metadata['final_dimensions'] = {
                'width': image.shape[1],
                'height': image.shape[0]
            }
            
            return {
                'success': True,
                'processed_images': processed_images,
                'metadata': metadata,
                'final_image': image
            }
            
        except Exception as e:
            logger.error(f"Pipeline error: {str(e)}")
            return {
                'success': False,
                'error': str(e),
                'metadata': metadata
            }
