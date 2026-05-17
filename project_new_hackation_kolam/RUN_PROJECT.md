# 🚀 How to Run the Kolam Platform

The virtual environment needs to be recreated on your machine. Follow these steps:

---

## Option 1: Recreate Virtual Environment (Recommended)

### Step 1: Delete Old Virtual Environment
```bash
# Delete the old enva folder
rmdir /s /q enva
```

### Step 2: Create New Virtual Environment
```bash
# Create new virtual environment
python -m venv enva
```

### Step 3: Activate Environment
```bash
# Windows CMD
enva\Scripts\activate.bat

# Windows PowerShell
enva\Scripts\Activate.ps1
```

### Step 4: Install Dependencies
```bash
pip install -r requirements.txt
```

### Step 5: Run the App
```bash
streamlit run app.py
```

---

## Option 2: Use System Python (Quick Test)

If you have Python and pip installed globally:

### Step 1: Install Dependencies Globally
```bash
pip install streamlit opencv-python numpy scipy scikit-image matplotlib pandas Pillow networkx plotly
```

### Step 2: Run the App
```bash
streamlit run app.py
```

---

## Option 3: Use Python Directly

If you have Python installed:

### Step 1: Install Streamlit
```bash
python -m pip install streamlit opencv-python numpy scipy scikit-image matplotlib pandas Pillow networkx plotly
```

### Step 2: Run with Python Module
```bash
python -m streamlit run app.py
```

---

## Expected Output

When Streamlit starts successfully, you should see:

```
  You can now view your Streamlit app in your browser.

  Local URL: http://localhost:8501
  Network URL: http://192.168.x.x:8501
```

Then your browser will automatically open to `http://localhost:8501`

---

## Troubleshooting

### Problem: "Python not found"
**Solution:** Install Python 3.8 or higher from https://www.python.org/downloads/

### Problem: "pip not found"
**Solution:** 
```bash
python -m ensurepip --upgrade
```

### Problem: "Module not found" errors
**Solution:** Install missing packages:
```bash
pip install -r requirements.txt
```

### Problem: Port 8501 already in use
**Solution:** Use a different port:
```bash
streamlit run app.py --server.port 8502
```

---

## Quick Commands Reference

```bash
# Check Python version
python --version

# Check if pip is installed
pip --version

# Check if streamlit is installed
streamlit --version

# List installed packages
pip list

# Install all dependencies
pip install -r requirements.txt

# Run the app
streamlit run app.py

# Run tests (after fixing environment)
python test_features.py
```

---

## What to Expect

Once the app is running, you'll see:

1. **10 Tabs** at the top:
   - 📊 Analyze Image
   - ✨ Generate New
   - 🔬 Advanced Analysis
   - 🖼️ Pattern Gallery
   - 🌿 L-System Generator
   - 🔀 Pattern Morphing
   - 📦 Batch Export
   - 📖 Tutorial Mode
   - 📈 Statistics Dashboard
   - 🎲 Random Explorer

2. **Interactive UI** with sliders, buttons, and visualizations

3. **Real-time Pattern Generation** as you adjust parameters

---

## First Steps After Launch

1. Click **🖼️ Pattern Gallery** tab
2. Select "Hexagonal Mandala" from dropdown
3. Choose "Turmeric Gold" color theme
4. Click **Download PNG** to save your first pattern!

---

## Need Help?

- Read **QUICKSTART.md** for a 5-minute tour
- Read **FEATURES.md** for detailed feature documentation
- Read **TROUBLESHOOTING.md** (below) for common issues

---

## Common Issues

### Issue: Import errors when running
**Cause:** Missing dependencies  
**Fix:** Run `pip install -r requirements.txt`

### Issue: Streamlit not found
**Cause:** Not installed or not in PATH  
**Fix:** Run `pip install streamlit`

### Issue: App crashes on startup
**Cause:** Syntax error or missing module  
**Fix:** Check the error message and install missing packages

### Issue: Features not working
**Cause:** Missing src/features.py  
**Fix:** Ensure all files are present (check PROJECT_MANIFEST.md)

---

## Alternative: Use Conda

If you prefer Conda:

```bash
# Create conda environment
conda create -n kolam python=3.9

# Activate environment
conda activate kolam

# Install dependencies
pip install -r requirements.txt

# Run app
streamlit run app.py
```

---

## Success Indicators

✅ No error messages in terminal  
✅ Browser opens automatically  
✅ App loads at http://localhost:8501  
✅ All 10 tabs visible  
✅ Can generate patterns  
✅ Can download files

---

## Performance Tips

- **First run may be slow** — Streamlit compiles the app
- **Subsequent runs are faster** — Cached
- **Large batches take time** — Be patient with Batch Export
- **L-System iterations >6** — May be slow

---

**🎨 Enjoy your Kolam Platform! ✨**
