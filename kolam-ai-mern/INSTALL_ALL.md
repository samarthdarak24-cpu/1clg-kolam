# 🚀 Complete MERN Stack Installation Guide

## Step 1: Install Node.js (Required)

### Download and Install:
1. Go to: https://nodejs.org/
2. Download **LTS version** (v20.x or higher)
3. Run the installer
4. ✅ Check "Automatically install necessary tools"
5. Click "Next" → "Next" → "Install"
6. Wait for installation to complete
7. Restart your computer

### Verify Installation:
```bash
node --version
npm --version
```

## Step 2: Install MongoDB (Required)

### Download and Install:
1. Go to: https://www.mongodb.com/try/download/community
2. Download **MongoDB Community Server**
3. Run the installer
4. Choose "Complete" installation
5. ✅ Check "Install MongoDB as a Service"
6. ✅ Check "Install MongoDB Compass" (GUI tool)
7. Click "Next" → "Install"

### Verify Installation:
```bash
mongod --version
```

## Step 3: Install All Project Dependencies

### Navigate to Project:
```bash
cd "C:\Users\darak\Downloads\project_new_hackation_kolam (2)\kolam-ai-mern"
```

### Install Backend Dependencies:
```bash
npm install
```

This will install:
- ✅ express (Web framework)
- ✅ mongoose (MongoDB ODM)
- ✅ cors (Cross-origin requests)
- ✅ dotenv (Environment variables)
- ✅ multer (File uploads)
- ✅ sharp (Image processing)
- ✅ body-parser (Request parsing)
- ✅ nodemon (Auto-restart server)
- ✅ concurrently (Run multiple commands)

### Create React Frontend:
```bash
npx create-react-app client
cd client
```

### Install Frontend Dependencies:
```bash
npm install react-router-dom axios
npm install -D tailwindcss postcss autoprefixer
npx tailwindcss init -p
```

This will install:
- ✅ react-router-dom (Routing)
- ✅ axios (HTTP client)
- ✅ tailwindcss (CSS framework)
- ✅ postcss (CSS processing)
- ✅ autoprefixer (CSS vendor prefixes)

## Step 4: Configure Tailwind CSS

Edit `client/tailwind.config.js`:
```javascript
/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: '#3525cd',
        secondary: '#5b598c',
        surface: '#f8f9ff',
      },
    },
  },
  plugins: [],
}
```

Edit `client/src/index.css`:
```css
@tailwind base;
@tailwind components;
@tailwind utilities;
```

## Step 5: Start MongoDB Service

### Windows:
```bash
# MongoDB should start automatically as a service
# To check status:
net start MongoDB

# If not running, start it:
net start MongoDB
```

## Step 6: Start Development Servers

### Terminal 1 - Backend Server:
```bash
cd "C:\Users\darak\Downloads\project_new_hackation_kolam (2)\kolam-ai-mern"
npm run server
```

### Terminal 2 - Frontend Server:
```bash
cd "C:\Users\darak\Downloads\project_new_hackation_kolam (2)\kolam-ai-mern\client"
npm start
```

### Or use concurrently (both at once):
```bash
cd "C:\Users\darak\Downloads\project_new_hackation_kolam (2)\kolam-ai-mern"
npm run dev
```

## 🌐 Access the Application

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000
- **MongoDB**: mongodb://localhost:27017

## 📦 Complete Dependency List

### Backend (package.json):
```json
{
  "dependencies": {
    "express": "^4.18.2",
    "mongoose": "^8.0.0",
    "cors": "^2.8.5",
    "dotenv": "^16.3.1",
    "multer": "^1.4.5-lts.1",
    "sharp": "^0.33.0",
    "body-parser": "^1.20.2"
  },
  "devDependencies": {
    "nodemon": "^3.0.1",
    "concurrently": "^8.2.2"
  }
}
```

### Frontend (client/package.json):
```json
{
  "dependencies": {
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "react-router-dom": "^6.20.0",
    "axios": "^1.6.0"
  },
  "devDependencies": {
    "tailwindcss": "^3.3.0",
    "postcss": "^8.4.0",
    "autoprefixer": "^10.4.0"
  }
}
```

## 🔧 Troubleshooting

### Node.js not found:
```bash
# Restart your terminal/computer after installing Node.js
# Add to PATH: C:\Program Files\nodejs\
```

### MongoDB not starting:
```bash
# Check if service is running:
sc query MongoDB

# Start manually:
"C:\Program Files\MongoDB\Server\7.0\bin\mongod.exe" --dbpath "C:\data\db"
```

### Port already in use:
```bash
# Kill process on port 5000:
npx kill-port 5000

# Kill process on port 3000:
npx kill-port 3000
```

### npm install fails:
```bash
# Clear cache:
npm cache clean --force

# Delete node_modules and reinstall:
rmdir /s /q node_modules
del package-lock.json
npm install
```

## ✅ Installation Checklist

- [ ] Node.js installed (v20+)
- [ ] npm installed (v10+)
- [ ] MongoDB installed
- [ ] MongoDB service running
- [ ] Backend dependencies installed
- [ ] React app created
- [ ] Frontend dependencies installed
- [ ] Tailwind CSS configured
- [ ] Backend server starts (port 5000)
- [ ] Frontend server starts (port 3000)
- [ ] Can access http://localhost:3000

## 🎉 You're Ready!

Once all steps are complete, you'll have a fully functional MERN stack application with:
- ✅ Professional UI with Tailwind CSS
- ✅ Express.js backend API
- ✅ MongoDB database
- ✅ React frontend
- ✅ Image upload and processing
- ✅ Pattern analysis features

---

**Need Help?** Check the error messages and refer to the troubleshooting section above.
