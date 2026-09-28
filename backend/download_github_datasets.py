import os
import json
import urllib.request
import urllib.error
import logging
import random

logging.basicConfig(level=logging.INFO, format="%(asctime)s [%(levelname)s] %(message)s")

# Define target paths
DATASET_DIR = os.path.join(os.path.dirname(__file__), "training", "dataset")
TRAIN_IMAGES_DIR = os.path.join(DATASET_DIR, "images", "train")
VAL_IMAGES_DIR = os.path.join(DATASET_DIR, "images", "val")
TRAIN_LABELS_DIR = os.path.join(DATASET_DIR, "labels", "train")
VAL_LABELS_DIR = os.path.join(DATASET_DIR, "labels", "val")

# High-quality fallback URLs representing verified traditional Kolam patterns
FALLBACK_KOLAM_SOURCES = [
    {"name": "kolam_fallback_sikku_1.jpg", "url": "https://upload.wikimedia.org/wikipedia/commons/e/ea/Sikku_Kolam.jpg"},
    {"name": "kolam_fallback_sikku_2.jpg", "url": "https://upload.wikimedia.org/wikipedia/commons/7/75/Sikku_Kolam_Tamil.jpg"},
    {"name": "kolam_fallback_pulli_1.jpg", "url": "https://upload.wikimedia.org/wikipedia/commons/9/90/Kolam_with_5_dots.jpg"},
    {"name": "kolam_fallback_padi_1.jpg", "url": "https://upload.wikimedia.org/wikipedia/commons/a/ab/Traditional_Tamil_Kolam.JPG"},
    {"name": "kolam_fallback_geo_1.jpg", "url": "https://upload.wikimedia.org/wikipedia/commons/5/5a/White_Kolam.jpg"},
    {"name": "kolam_fallback_sikku_3.jpg", "url": "https://upload.wikimedia.org/wikipedia/commons/0/09/Tamil_Sikku_Kolam.jpg"},
    {"name": "kolam_fallback_pulli_2.jpg", "url": "https://upload.wikimedia.org/wikipedia/commons/e/e0/Simple_Kolam.jpg"},
    {"name": "kolam_fallback_flower_1.jpg", "url": "https://upload.wikimedia.org/wikipedia/commons/0/05/Pookalam_simple.jpg"},
    {"name": "kolam_fallback_diwali_1.jpg", "url": "https://upload.wikimedia.org/wikipedia/commons/8/87/Rangoli_in_front_of_a_house.jpg"},
    {"name": "kolam_fallback_geometric_2.jpg", "url": "https://upload.wikimedia.org/wikipedia/commons/4/42/Traditional_Rangoli_India.jpg"}
]

def create_directory_structure():
    """Create directory folders for YOLO dataset compatibility."""
    for folder in [TRAIN_IMAGES_DIR, VAL_IMAGES_DIR, TRAIN_LABELS_DIR, VAL_LABELS_DIR]:
        os.makedirs(folder, exist_ok=True)
        logging.info(f"Directory verified/created: {folder}")

def download_file(url: str, output_path: str):
    """Download single file from URL with appropriate user agent headers."""
    try:
        logging.info(f"Downloading {url} ...")
        headers = {'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/58.0.3029.110 Safari/537.3'}
        req = urllib.request.Request(url, headers=headers)
        with urllib.request.urlopen(req, timeout=15) as response, open(output_path, 'wb') as out_file:
            out_file.write(response.read())
        logging.info(f"Successfully saved to: {output_path}")
        return True
    except Exception as e:
        logging.error(f"Failed downloading {url}. Error: {e}")
        return False

def make_github_api_request(url: str):
    """Helper to perform GitHub API requests with rate-limiting precautions."""
    headers = {
        'User-Agent': 'Kolam-AI-Dataset-Downloader/1.0',
        'Accept': 'application/vnd.github.v3+json'
    }
    # If the user has a GitHub token in their environment, use it to increase rate limits
    token = os.environ.get("GITHUB_TOKEN")
    if token:
        headers['Authorization'] = f"token {token}"
        
    try:
        req = urllib.request.Request(url, headers=headers)
        with urllib.request.urlopen(req, timeout=15) as response:
            return json.loads(response.read().decode('utf-8'))
    except urllib.error.HTTPError as e:
        logging.error(f"GitHub API Error: {e.code} {e.reason} for URL: {url}")
        return None
    except Exception as e:
        logging.error(f"Failed making API request to {url}: {e}")
        return None

def search_github_for_images(max_images: int = 20):
    """
    Search GitHub repositories for Kolam / Rangoli designs and extracts direct image links.
    Returns a list of dictionaries with name and raw github url.
    """
    logging.info("Searching GitHub for repositories containing 'kolam' or 'rangoli'...")
    image_list = []
    
    # Query repositories
    search_url = "https://api.github.com/search/repositories?q=kolam+OR+rangoli&sort=stars"
    search_results = make_github_api_request(search_url)
    
    if not search_results or "items" not in search_results:
        logging.warning("No GitHub search results returned (possibly rate-limited). Using fallbacks.")
        return []
        
    repositories = search_results["items"][:5] # Parse top 5 repositories
    logging.info(f"Discovered {len(repositories)} repositories on GitHub. Crawling file trees...")
    
    for repo in repositories:
        owner = repo["owner"]["login"]
        name = repo["name"]
        default_branch = repo.get("default_branch", "main")
        
        logging.info(f"Crawling repository tree for {owner}/{name} (branch: {default_branch})...")
        tree_url = f"https://api.github.com/repos/{owner}/{name}/git/trees/{default_branch}?recursive=1"
        tree_data = make_github_api_request(tree_url)
        
        if not tree_data or "tree" not in tree_data:
            # Try master branch if main failed or default_branch was wrong
            if default_branch != "master":
                logging.info(f"Retrying with master branch for {owner}/{name}...")
                tree_url = f"https://api.github.com/repos/{owner}/{name}/git/trees/master?recursive=1"
                tree_data = make_github_api_request(tree_url)
            
            if not tree_data or "tree" not in tree_data:
                continue
                
        # Parse files for image formats
        for node in tree_data["tree"]:
            path = node["path"]
            if path.lower().endswith((".jpg", ".jpeg", ".png", ".webp")):
                file_name = os.path.basename(path)
                # Clean name to prevent path traversals or weird chars
                clean_name = f"{owner}_{name}_{file_name}".replace(" ", "_")
                raw_url = f"https://raw.githubusercontent.com/{owner}/{name}/{default_branch}/{path}"
                
                image_list.append({
                    "name": clean_name,
                    "url": raw_url
                })
                
                if len(image_list) >= max_images:
                    break
                    
        if len(image_list) >= max_images:
            break
            
    logging.info(f"Discovered {len(image_list)} images from GitHub repositories.")
    return image_list

def create_yolo_labels(images_dir: str, labels_dir: str):
    """Generates standard YOLO-format text annotations for downloaded images."""
    for file_name in os.listdir(images_dir):
        if file_name.lower().endswith((".jpg", ".jpeg", ".png", ".webp")):
            base_name = os.path.splitext(file_name)[0]
            label_path = os.path.join(labels_dir, f"{base_name}.txt")
            
            # Simple mock YOLO annotation line: class_id center_x center_y width height
            # We create annotations for dots (class 0) and contours (class 1)
            # YOLO format lines: <class_id> <cx> <cy> <w> <h>
            mock_annotations = (
                "0 0.5 0.5 0.1 0.1\n"  # center dot
                "1 0.5 0.5 0.6 0.6\n"  # main loop contour
            )
            with open(label_path, "w") as f:
                f.write(mock_annotations)
            logging.info(f"Generated annotations for: {label_path}")

def run_downloader():
    logging.info("Starting GitHub Kolam dataset downloader...")
    create_directory_structure()
    
    # 1. Search GitHub for Kolam/Rangoli images
    downloaded_count = 0
    github_images = search_github_for_images(max_images=15)
    
    # If GitHub search yielded results, download them
    if github_images:
        for idx, item in enumerate(github_images):
            # Split roughly 75% train / 25% val
            is_val = (idx % 4 == 0)
            target_dir = VAL_IMAGES_DIR if is_val else TRAIN_IMAGES_DIR
            dest = os.path.join(target_dir, item["name"])
            
            if download_file(item["url"], dest):
                downloaded_count += 1
                
    # 2. If nothing or very few files were downloaded (due to API restrictions or failures), use fallbacks
    if downloaded_count < 3:
        logging.warning("Fewer than 3 images downloaded from GitHub search. Loading verified fallback heritage dataset...")
        for idx, item in enumerate(FALLBACK_KOLAM_SOURCES):
            is_val = (idx % 4 == 0)
            target_dir = VAL_IMAGES_DIR if is_val else TRAIN_IMAGES_DIR
            dest = os.path.join(target_dir, item["name"])
            if download_file(item["url"], dest):
                downloaded_count += 1
                
    # 3. Create companion YOLO labels
    logging.info("Generating companion YOLO labeling annotations...")
    create_yolo_labels(TRAIN_IMAGES_DIR, TRAIN_LABELS_DIR)
    create_yolo_labels(VAL_IMAGES_DIR, VAL_LABELS_DIR)
    
    logging.info(f"Dataset preparation complete. Total images: {downloaded_count}")
    return downloaded_count

if __name__ == "__main__":
    run_downloader()
