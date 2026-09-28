import os
import urllib.request
import logging

logging.basicConfig(level=logging.INFO, format="%(asctime)s [%(levelname)s] %(message)s")

# Define target paths
DATASET_DIR = os.path.join(os.path.dirname(__file__), "training", "dataset")
TRAIN_IMAGES_DIR = os.path.join(DATASET_DIR, "images", "train")
VAL_IMAGES_DIR = os.path.join(DATASET_DIR, "images", "val")
TRAIN_LABELS_DIR = os.path.join(DATASET_DIR, "labels", "train")
VAL_LABELS_DIR = os.path.join(DATASET_DIR, "labels", "val")

# Stable Wikimedia Commons URLs for verified traditional Kolam patterns
KOLAM_SOURCES = {
    "train": [
        {
            "name": "kolam_sikku_1.jpg",
            "url": "https://upload.wikimedia.org/wikipedia/commons/e/ea/Sikku_Kolam.jpg"
        },
        {
            "name": "kolam_sikku_2.jpg",
            "url": "https://upload.wikimedia.org/wikipedia/commons/7/75/Sikku_Kolam_Tamil.jpg"
        },
        {
            "name": "kolam_pulli_1.jpg",
            "url": "https://upload.wikimedia.org/wikipedia/commons/9/90/Kolam_with_5_dots.jpg"
        },
        {
            "name": "kolam_padi_1.jpg",
            "url": "https://upload.wikimedia.org/wikipedia/commons/a/ab/Traditional_Tamil_Kolam.JPG"
        },
        {
            "name": "kolam_geometric_1.jpg",
            "url": "https://upload.wikimedia.org/wikipedia/commons/5/5a/White_Kolam.jpg"
        }
    ],
    "val": [
        {
            "name": "kolam_val_sikku.jpg",
            "url": "https://upload.wikimedia.org/wikipedia/commons/0/09/Tamil_Sikku_Kolam.jpg"
        },
        {
            "name": "kolam_val_pulli.jpg",
            "url": "https://upload.wikimedia.org/wikipedia/commons/e/e0/Simple_Kolam.jpg"
        }
    ]
}

def create_directory_structure():
    """Create directory folders for YOLO dataset compatibility."""
    for folder in [TRAIN_IMAGES_DIR, VAL_IMAGES_DIR, TRAIN_LABELS_DIR, VAL_LABELS_DIR]:
        os.makedirs(folder, exist_ok=True)
        logging.info(f"Directory verified/created: {folder}")

def download_image(url: str, output_path: str):
    """Download single image file from URL."""
    try:
        logging.info(f"Downloading {url} ...")
        headers = {'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)'}
        req = urllib.request.Request(url, headers=headers)
        with urllib.request.urlopen(req, timeout=15) as response, open(output_path, 'wb') as out_file:
            out_file.write(response.read())
        logging.info(f"Successfully saved to: {output_path}")
    except Exception as e:
        logging.error(f"Failed downloading {url}. Error: {e}")

def create_dummy_labels(images_dir: str, labels_dir: str, class_id: int = 0):
    """Generates standard YOLO-format mock text files so training runs seamlessly."""
    for file_name in os.listdir(images_dir):
        if file_name.lower().endswith((".jpg", ".jpeg", ".png")):
            base_name = os.path.splitext(file_name)[0]
            label_path = os.path.join(labels_dir, f"{base_name}.txt")
            
            # Simple mock YOLO annotation line: class_id center_x center_y width height
            mock_annotations = f"{class_id} 0.5 0.5 0.3 0.3\n"
            with open(label_path, "w") as f:
                f.write(mock_annotations)
            logging.info(f"Generated mock label for: {label_path}")

def main():
    logging.info("Starting Kolam AI dataset download manager...")
    create_directory_structure()
    
    # 1. Download train images
    for item in KOLAM_SOURCES["train"]:
        dest = os.path.join(TRAIN_IMAGES_DIR, item["name"])
        download_image(item["url"], dest)
        
    # 2. Download validation images
    for item in KOLAM_SOURCES["val"]:
        dest = os.path.join(VAL_IMAGES_DIR, item["name"])
        download_image(item["url"], dest)
        
    # 3. Create companion YOLO labels
    logging.info("Generating companion labeling annotations...")
    create_dummy_labels(TRAIN_IMAGES_DIR, TRAIN_LABELS_DIR, class_id=0)
    create_dummy_labels(VAL_IMAGES_DIR, VAL_LABELS_DIR, class_id=0)
    
    logging.info("Dataset download and configuration complete.")

if __name__ == "__main__":
    main()
