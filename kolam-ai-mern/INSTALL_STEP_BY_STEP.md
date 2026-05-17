# 📦 Step-by-Step Installation Guide

## ✅ Already Installed
- ✅ Node.js v24.15.0
- ✅ NPM 11.12.1
- ✅ Python 3.11.8
- ✅ Backend NPM packages (152 packages)
- ✅ Frontend NPM packages (1304 packages)

## ❌ Need to Install
- ❌ MongoDB

---

## 🔧 Install MongoDB - Choose ONE Method

### Method 1: Using Chocolatey (Easiest - Recommended)

**Step 1:** Open PowerShell as Administrator
- Press `Win + X`
- Click "Windows PowerShell (Admin)" or "Terminal (Admin)"

**Step 2:** Install Chocolatey (if not installed)
```powershell
Set-ExecutionPolicy Bypass -Scope Process -Force
[System.Net.ServicePointManager]::SecurityProtocol = [System.Net.ServicePointManager]::SecurityProtocol -bor 3072
iex ((New-Object System.Net.WebClient).DownloadString('https://community.chocolatey.org/install.ps1'))
```

**Step 3:** Install MongoDB
```powershell
choco install mongodb -y
```

**Step 4:** Refresh environment variables
```powershell
refreshenv
```

---

### Method 2: Using winget (Windows 10/11)

**Step 1:** Open PowerShell as Administrator

**Step 2:** Install MongoDB
```powershell
winget install MongoDB.Server -e
```

---

### Method 3: Manual Download (Most Reliable)

**Step 1:** Download MongoDB
- Visit: https://www.mongodb.com/try/download/community
- Click "Download" for Windows
- Choose "MongoDB Community Server"
- Version: 7.0.x (latest)

**Step 2:** Run the Installer
- Double-click the downloaded `.msi` file
- Choose "Complete" installation
- Check "Install MongoDB as a Service"
- Check "Install MongoDB Compass" (optional GUI)
- Click "Install"

**Step 3:** Verify Installation
Open Command Prompt and run:
```cmd
mongod --version
```

---

### Method 4: Use MongoDB Atlas (Cloud - No Installation)

**Step 1:** Create Account
- Visit: https://www.mongodb.com/cloud/atlas
- Sign up for free

**Step 2:** Create Cluster
- Click "Build a Database"
- Choose "Free" tier
- Select region closest to you
- Click "Create"

**Step 3:** Get Connection String
- Click "Connect"
- Choose "Connect your application"
- Copy the connection string

**Step 4:** Update .env file
```env
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/kolam-ai
```

---

## 🚀 After MongoDB Installation

### Start MongoDB Service

**Option A: Windows Service (if installed as service)**
```cmd
net start MongoDB
```

**Option B: Manual Start**
```cmd
mongod --dbpath C:\data\db
```

**Option C: Use the provided script**
```cmd
Start-MongoDB.ps1
```

---

## ✅ Verify Everything is Installed

Run this command:
```cmd
CHECK_REQUIREMENTS.bat
```

---

## 🎯 Start Your Application

Once MongoDB is installed and running:

```cmd
npm run dev
```

Or double-click:
```
START_KOLAM_AI.bat
```

Then open: http://localhost:3000

---

## 📝 Quick Commands Reference

### Check if MongoDB is installed
```cmd
mongod --version
```

### Check if MongoDB is running
```cmd
tasklist | findstr mongod
```

### Start MongoDB
```cmd
mongod --dbpath C:\data\db
```

### Stop MongoDB
```cmd
taskkill /F /IM mongod.exe
```

### Start Application
```cmd
npm run dev
```

---

## 💡 Important Notes

1. **MongoDB is Optional** - Your app works without it! You just won't have:
   - Persistent storage
   - Analysis history
   - Pattern database

2. **Python is Already Installed** - You have Python 3.11.8
   - Install image processing libraries:
   ```cmd
   pip install opencv-python pillow numpy
   ```

3. **All NPM Packages are Installed** - Both frontend and backend are ready!

---

## 🎉 Current Status

Your application is **95% ready**!

**What's Working:**
- ✅ Node.js & NPM
- ✅ All code files
- ✅ All NPM dependencies
- ✅ Python
- ✅ Backend server
- ✅ Frontend React app

**What's Optional:**
- ⚠️ MongoDB (for data persistence)

**You can start using the app RIGHT NOW without MongoDB!**

Just run:
```cmd
npm run dev
```

And open: http://localhost:3000

---

## 🆘 Need Help?

If you have any issues:
1. Run `CHECK_REQUIREMENTS.bat` to see status
2. Check the console for error messages
3. MongoDB errors are OK if MongoDB isn't installed
4. The app will work fine without MongoDB!
