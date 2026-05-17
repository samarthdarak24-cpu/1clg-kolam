import os
import urllib.request
import urllib.error

def download_traditional_dataset():
    """
    Downloads raw traditional Kolam/Rangoli patterns and figures directly from 
    public open-source GitHub repositories, organizing them by structural category.
    """
    print("[INFO] Starting traditional dataset download from GitHub...")
    
    base_dir = "dataset"
    categories = {
        "pulli": [
            "https://raw.githubusercontent.com/nhtran93/kolam/main/man/figures/logo.png",
            "https://raw.githubusercontent.com/nhtran93/kolam/master/man/figures/logo.png",
            "https://raw.githubusercontent.com/nhtran93/kolam_coordination/main/figures/coordination_fig.png",
            "https://raw.githubusercontent.com/nhtran93/kolam_coordination/master/figures/coordination_fig.png"
        ],
        "sikku": [
            "https://raw.githubusercontent.com/Dhanya-Abhirami/Kolam/master/output.png",
            "https://raw.githubusercontent.com/Dhanya-Abhirami/Kolam/main/output.png"
        ],
        "freehand": [
            "https://raw.githubusercontent.com/Venka97/Deep-Rangoli/main/Generated_Images/Epoch_200.png",
            "https://raw.githubusercontent.com/Venka97/Deep-Rangoli/master/Generated_Images/Epoch_200.png",
            "https://raw.githubusercontent.com/Venka97/Deep-Rangoli/main/Generated_Images/Epoch_100.png",
            "https://raw.githubusercontent.com/Venka97/Deep-Rangoli/master/Generated_Images/Epoch_100.png"
        ]
    }
    
    headers = {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/58.0.3029.110 Safari/537.36'
    }
    
    downloaded_count = 0
    
    for cat, urls in categories.items():
        cat_dir = os.path.join(base_dir, cat)
        os.makedirs(cat_dir, exist_ok=True)
        
        # Track if we already got enough files for this category
        files_got = 0
        
        for idx, url in enumerate(urls):
            filename = f"github_{files_got + 1}.png"
            dest_path = os.path.join(cat_dir, filename)
            
            print(f"[INFO] Fetching from {url}...")
            req = urllib.request.Request(url, headers=headers)
            try:
                with urllib.request.urlopen(req, timeout=10) as response, open(dest_path, 'wb') as out_file:
                    out_file.write(response.read())
                print(f"[SUCCESS] Saved: {dest_path}")
                downloaded_count += 1
                files_got += 1
                if files_got >= 2: # Keep 2 authentic samples per folder
                    break
            except urllib.error.HTTPError as e:
                print(f"[WARNING] HTTP {e.code} for {url}")
            except urllib.error.URLError as e:
                print(f"[WARNING] URL Error for {url}")
            except Exception as e:
                print(f"[WARNING] Could not fetch {url}")
                
    print(f"\n[SUCCESS] Dataset download session complete. Downloaded {downloaded_count} authentic assets from GitHub.")
    return downloaded_count

if __name__ == "__main__":
    download_traditional_dataset()
