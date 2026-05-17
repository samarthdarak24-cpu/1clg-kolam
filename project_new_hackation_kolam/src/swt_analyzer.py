import cv2
import numpy as np
import os

def compute_swt(image_path):
    """
    Computes a simplified Stroke Width Transform (SWT) feature representation for Kolam lines.
    This calculates average chalk stroke widths, variances, and line metrics.
    """
    # Load image in grayscale
    img = cv2.imread(image_path, cv2.IMREAD_GRAYSCALE)
    if img is None:
        raise ValueError(f"Could not load image at path: {image_path}")

    # Resize for processing speed
    img = cv2.resize(img, (300, 300))
    
    # Apply bilateral filter to preserve edges while smoothing noise
    smoothed = cv2.bilateralFilter(img, 9, 75, 75)
    
    # Compute Canny Edges
    edges = cv2.Canny(smoothed, 50, 150)
    
    # Compute gradients using Sobel operators
    sobelx = cv2.Sobel(smoothed, cv2.CV_64F, 1, 0, ksize=3)
    sobely = cv2.Sobel(smoothed, cv2.CV_64F, 0, 1, ksize=3)
    
    height, width = edges.shape
    swt_map = np.zeros((height, width), dtype=np.float32)
    swt_map.fill(np.nan)
    
    rays = []
    
    # Step 1: Cast rays from edge pixels along gradient direction to find matching edges
    for y in range(height):
        for x in range(width):
            if edges[y, x] > 0:
                gx = sobelx[y, x]
                gy = sobely[y, x]
                
                mag = np.sqrt(gx**2 + gy**2)
                if mag == 0:
                    continue
                    
                # Normalize gradient directions
                dx = gx / mag
                dy = gy / mag
                
                # Cast ray
                ray = []
                cur_x, cur_y = float(x), float(y)
                step = 1.0
                
                matched = False
                for s in range(1, 40): # max stroke width search range
                    cur_x += dx * step
                    cur_y += dy * step
                    
                    ix, iy = int(round(cur_x)), int(round(cur_y))
                    if ix < 0 or ix >= width or iy < 0 or iy >= height:
                        break
                        
                    ray.append((ix, iy))
                    
                    # If we hit another edge pixel
                    if edges[iy, ix] > 0:
                        # Check if gradient is opposing
                        opp_gx = sobelx[iy, ix]
                        opp_gy = sobely[iy, ix]
                        opp_mag = np.sqrt(opp_gx**2 + opp_gy**2)
                        
                        if opp_mag > 0:
                            opp_dx = opp_gx / opp_mag
                            opp_dy = opp_gy / opp_mag
                            
                            # Dot product should be negative (opposing direction)
                            dot_prod = dx * opp_dx + dy * opp_dy
                            if dot_prod < -0.2:
                                matched = True
                                break
                                
                if matched and len(ray) > 0:
                    width_val = np.sqrt((x - cur_x)**2 + (y - cur_y)**2)
                    for rx, ry in ray:
                        if np.isnan(swt_map[ry, rx]) or swt_map[ry, rx] > width_val:
                            swt_map[ry, rx] = width_val
                    rays.append(width_val)
                    
    # Clean up and compute stats
    valid_widths = swt_map[~np.isnan(swt_map)]
    if len(valid_widths) == 0:
        valid_widths = np.array([2.0]) # fallback standard chalk width
        
    mean_width = float(np.mean(valid_widths))
    var_width = float(np.var(valid_widths))
    max_width = float(np.max(valid_widths))
    min_width = float(np.min(valid_widths))
    
    # Calculate simple symmetry correlation (horizontal reflective match score)
    flipped = cv2.flip(edges, 1)
    overlap = np.sum(cv2.bitwise_and(edges, flipped))
    total = np.sum(cv2.bitwise_or(edges, flipped))
    symmetry_coeff = float(overlap / total) if total > 0 else 0.5
    
    # Detect loops count via contour hierarchy
    contours, hierarchy = cv2.findContours(edges, cv2.RETR_TREE, cv2.CHAIN_APPROX_SIMPLE)
    loops_count = len(contours)
    
    return {
        "mean_stroke_width": mean_width,
        "stroke_width_variance": var_width,
        "max_stroke_width": max_width,
        "min_stroke_width": min_width,
        "loops_count": loops_count,
        "symmetry_coeff": symmetry_coeff
    }

if __name__ == "__main__":
    # Test simple mock creation
    print("SWT Module compiled successfully.")
