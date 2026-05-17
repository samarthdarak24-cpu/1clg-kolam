# 🚀 Complete Installation Guide - Kolam AI MERN Stack

## 📦 What You Need to Install

### Required:
1. ✅ **Node.js** (v18 or higher) - Already installed ✓
2. ✅ **NPM packages** - Already installed ✓

### Optional but Recommended:
3. 🔶 **MongoDB** - For saving analysis results
4. 🔶 **Python** - For advanced image processing

---

## 🎯 Quick Installation (Automated)

### Option 1: One-Click Install Everything

**Run this command as Administrator:**
```batch
INSTALL_ALL_REQUIREMENTS.bat
```

This will:
- Check Node.js installation
- Install MongoDB automatically
- Install all NPM dependencies
- Install Python libraries (if Python is available)
- Start the application

---

## 📋 Manual Installation Steps

### Step 1: Install MongoDB

#### Method A: Using PowerShell (Recommended)
```powershell
# Run as Administrator
powershell -ExecutionPolicy Bypass -File Install-MongoDB.ps1
```

#### Method B: Using Batch File
```batch
INSTALL_MONGODB.bat
```

#### Method C: Manual Download
1. Visit: https://www.mongodb.com/try/download/community
2. Download **MongoDB Community Server** for Windows
3. Run the installer
4. Choose **"Complete"** installation
5. Check **"Install MongoDB as a Service"**
6. Complete the installation

#### Method D: Use MongoDB Atlas (Cloud - No Installation)
1. Visit: https://www.mongodb.com/cloud/atlas
2. Create a free account
3. Create a cluster
4. Get your connection string
5. Update `.env` file with your connection string:
   ```
   MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/kolam-ai
   ```

---

### Step 2: Start MongoDB

#### If installed as Windows Service:
```batch
net start MongoDB
```

#### If installed manually:
```batch
Start-MongoDB.ps1
```

Or manually:
```batch
mongod --dbpath C:\data\db
```

---

### Step 3: Verify Installation

Run the requirements checker:
```batch
CHECK_REQUIREMENTS.bat
```

This will show you what's installed and what's missing.

---

## 🔧 Installation Commands Reference

### Install Backend Dependencies
```batch
npm install
```

### Install Frontend Dependencies
```batch
cd client
npm install
cd ..
```

### Install All Dependencies at Once
```batch
npm run install-all
```

---

## 🐍 Python Setup (Optional)

### Install Python
1. Download from: https://www.python.org/downloads/
2. **Important:** Check "Add Python to PATH" during installation
3. Install required libraries:
   ```batch
   pip install opencv-python pillow numpy
   ```

---

## 🚀 Starting the Application

### Start Both Servers (Recommended)
```batch
npm run dev
```

### Start Backend Only
```batch
npm run server
```

### Start Frontend Only
```batch
npm run client
```

---

## 🌐 Access URLs

Once started:
- **Frontend (React):** http://localhost:3000
- **Backend (Express):** http://localhost:5000
- **MongoDB:** mongodb://localhost:27017

---

## 🛠️ Troubleshooting

### MongoDB Won't Install

**Solution 1:** Use MongoDB Atlas (cloud version - no installation needed)
- Visit: https://www.mongodb.com/cloud/atlas
- Free tier available

**Solution 2:** Install using Chocolatey
```batch
# Install Chocolatey first (as Administrator)
@"%SystemRoot%\System32\WindowsPowerShell\v1.0\powershell.exe" -NoProfile -InputFormat None -ExecutionPolicy Bypass -Command "iex ((New-Object System.Net.WebClient).DownloadString('https://chocolatey.org/install.ps1'))"

# Then install MongoDB
choco install mongodb -y
```

**Solution 3:** Install using winget (Windows 10/11)
```batch
winget install MongoDB.Server
```

### MongoDB Won't Start

**Check if already running:**
```batch
tasklist | findstr mongod
```

**Kill existing process:**
```batch
taskkill /F /IM mongod.exe
```

**Start fresh:**
```batch
mongod --dbpath C:\data\db
```

### Port Already in Use

**Check what's using port 3000 or 5000:**
```batch
netstat -ano | findstr :3000
netstat -ano | findstr :5000
```

**Kill the process:**
```batch
taskkill /F /PID <process_id>
```

### NPM Install Fails

**Clear cache and retry:**
```batch
npm cache clean --force
npm install
```

**Delete node_modules and reinstall:**
```batch
rmdir /s /q node_modules
rmdir /s /q client\node_modules
npm run install-all
```

---

## 📁 Installation Files Reference

| File | Purpose |
|------|---------|
| `INSTALL_ALL_REQUIREMENTS.bat` | Install everything automatically |
| `INSTALL_MONGODB.bat` | Install MongoDB only |
| `Install-MongoDB.ps1` | PowerShell MongoDB installer |
| `Start-MongoDB.ps1` | Start MongoDB server |
| `CHECK_REQUIREMENTS.bat` | Check what's installed |
| `START_APPLICATION.md` | How to run the app |

---

## ✅ Verification Checklist

Run `CHECK_REQUIREMENTS.bat` to verify:

- [ ] Node.js installed
- [ ] NPM installed
- [ ] MongoDB installed (optional)
- [ ] MongoDB running (optional)
- [ ] Backend dependencies installed
- [ ] Frontend dependencies installed
- [ ] Ports 3000 and 5000 available

---

## 🎯 Quick Start After Installation

1. **Check everything is installed:**
   ```batch
   CHECK_REQUIREMENTS.bat
   ```

2. **Start MongoDB** (if installed):
   ```batch
   Start-MongoDB.ps1
   ```

3. **Start the application:**
   ```batch
   npm run dev
   ```

4. **Open browser:**
   ```
   http://localhost:3000
   ```

---

## 💡 Tips

### Running Without MongoDB
The app will work without MongoDB! Analysis results just won't be saved to a database. You'll see a warning in the console, but all features will work.

### Using Cloud MongoDB
If you don't want to install MongoDB locally, use MongoDB Atlas (free cloud version). Just update the `.env` file with your connection string.

### Python is Optional
Python is only needed for advanced image processing features. The app works fine without it using JavaScript-based processing.

---

## 📞 Need Help?

1. Run `CHECK_REQUIREMENTS.bat` to see what's missing
2. Check the console logs for error messages
3. Make sure all ports (3000, 5000, 27017) are available
4. Try restarting your computer if installations don't take effect

---

## 🎉 You're All Set!

Once everything is installed, just run:
```batch
npm run dev
```

And open http://localhost:3000 in your browser!

**Happy Analyzing! 🎨✨**
