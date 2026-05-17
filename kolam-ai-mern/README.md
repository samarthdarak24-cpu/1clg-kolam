# 🎨 Kolam AI - Professional Pattern Analysis Platform

> A modern MERN stack application for analyzing Kolam patterns using AI and computer vision

![Status](https://img.shields.io/badge/status-running-success)
![Node](https://img.shields.io/badge/node-v24.15.0-green)
![React](https://img.shields.io/badge/react-18.2.0-blue)
![MongoDB](https://img.shields.io/badge/mongodb-optional-yellow)

---

## ✨ Features

- 🖼️ **Drag & Drop Image Upload** - Support for PNG, JPG, RAW formats
- 🎛️ **Advanced Configuration** - Multiple filters and adjustable parameters
- 📊 **Real-time Analysis** - Instant pattern analysis with visual feedback
- 🎨 **Professional UI** - Modern design with Tailwind CSS and glass-morphism
- 📈 **Detailed Insights** - Complexity scores, symmetry analysis, neural fit
- 💾 **Export Options** - PDF reports and JSON/CSV data export
- 🔍 **Interactive Viewport** - Zoom, grid overlay, and layer controls

---

## 🚀 Quick Start

### ✅ Application is Already Running!

**Open your browser and visit:**
```
http://localhost:3000
```

### 🛑 To Stop the Application
Press `Ctrl+C` in the terminal window

### 🔄 To Restart
```batch
npm run dev
```

---

## 📦 Installation Status

### ✅ Installed Components

| Component | Status | Version |
|-----------|--------|---------|
| Node.js | ✅ Installed | v24.15.0 |
| NPM | ✅ Installed | Latest |
| Backend Packages | ✅ Installed | 152 packages |
| Frontend Packages | ✅ Installed | 1304 packages |
| Express Server | ✅ Running | Port 5000 |
| React App | ✅ Running | Port 3000 |

### ⚠️ Optional Components

| Component | Status | Required? |
|-----------|--------|-----------|
| MongoDB | ❌ Not Installed | Optional |
| Python | ❓ Unknown | Optional |

---

## 📖 Documentation

### Quick Links
- 📘 [Complete Installation Guide](COMPLETE_INSTALLATION_GUIDE.md)
- 🚀 [Start Application Guide](START_APPLICATION.md)
- 📊 [Application Status](APPLICATION_STATUS.md)
- ✅ [Check Requirements](CHECK_REQUIREMENTS.bat)

### Installation Scripts
- `INSTALL_ALL_REQUIREMENTS.bat` - Install everything
- `INSTALL_MONGODB.bat` - Install MongoDB only
- `Install-MongoDB.ps1` - PowerShell MongoDB installer
- `QUICK_START_NO_MONGODB.bat` - Start without MongoDB

---

## 🎯 How to Use

### 1. Access the Application
Open http://localhost:3000 in your browser

### 2. Upload an Image
- Click the upload area or drag & drop
- Supported: PNG, JPG, RAW (max 50MB)

### 3. Configure Analysis
- **Base Filter:** Choose from Sobel, Gaussian, Canny, or Neural Style Transfer
- **Edge Sensitivity:** Adjust 0-100
- **Noise Suppression:** Adjust 0-50
- **Features:** Toggle Symmetry, Fractal, Color Histogram

### 4. Run Analysis
Click "Run Analysis" button and view results

### 5. Export Results
Download as PDF report or JSON/CSV data

---

## 🏗️ Tech Stack

### Frontend
- **React** 18.2.0 - UI framework
- **Tailwind CSS** 3.3.6 - Styling
- **React Router** 6.20.0 - Navigation
- **Axios** 1.6.2 - HTTP client

### Backend
- **Node.js** 24.15.0 - Runtime
- **Express** 4.18.2 - Web framework
- **Mongoose** 8.0.0 - MongoDB ODM
- **Multer** 1.4.5 - File uploads

### Optional
- **MongoDB** - Database (optional)
- **Python** - Image processing (optional)

---

## 📁 Project Structure

```
kolam-ai-mern/
├── client/                    # React Frontend
│   ├── public/               # Static files
│   ├── src/
│   │   ├── components/       # React components
│   │   │   ├── TopNavBar.jsx
│   │   │   ├── Sidebar.jsx
│   │   │   ├── MainViewport.jsx
│   │   │   └── InsightsPanel.jsx
│   │   ├── services/         # API services
│   │   │   └── api.js
│   │   ├── App.js           # Main app
│   │   ├── index.js         # Entry point
│   │   └── index.css        # Styles
│   ├── package.json
│   └── tailwind.config.js
│
├── routes/                    # API routes
│   ├── analysis.js          # Analysis endpoints
│   ├── patterns.js          # Pattern CRUD
│   └── export.js            # Export features
│
├── models/                    # Database models
│   └── Pattern.js
│
├── uploads/                   # Uploaded images
├── server.js                  # Express server
├── package.json              # Dependencies
└── .env                      # Configuration
```

---

## ⚙️ Configuration

### Environment Variables (.env)
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/kolam-ai
NODE_ENV=development
```

### Available Scripts

```batch
# Start both frontend and backend
npm run dev

# Start backend only
npm run server

# Start frontend only
npm run client

# Build for production
npm run build

# Install all dependencies
npm run install-all
```

---

## 🔧 MongoDB Setup (Optional)

### Why MongoDB?
- Save analysis history
- Store pattern database
- Enable pattern comparison

### Installation Options

#### Option 1: Automated
```batch
INSTALL_MONGODB.bat
```

#### Option 2: Manual Download
1. Visit: https://www.mongodb.com/try/download/community
2. Download and install
3. Restart application

#### Option 3: Cloud (No Installation)
1. Visit: https://www.mongodb.com/cloud/atlas
2. Create free account
3. Update `.env` with connection string

### Without MongoDB
The app works perfectly fine without MongoDB! You just won't have:
- Persistent analysis history
- Pattern database storage
- Historical comparisons

---

## 🐛 Troubleshooting

### Check System Status
```batch
CHECK_REQUIREMENTS.bat
```

### Common Issues

#### Port Already in Use
```batch
netstat -ano | findstr :3000
taskkill /F /PID <process_id>
```

#### MongoDB Connection Error
This is **normal** if MongoDB is not installed. The app will work fine!

#### NPM Install Fails
```batch
npm cache clean --force
npm run install-all
```

#### Application Won't Start
```batch
# Reinstall dependencies
rmdir /s /q node_modules
rmdir /s /q client\node_modules
npm run install-all

# Restart
npm run dev
```

---

## 📊 API Endpoints

### Analysis
- `POST /api/analysis/run` - Run pattern analysis
- `GET /api/analysis/history` - Get analysis history

### Patterns
- `GET /api/patterns` - Get all patterns
- `GET /api/patterns/:id` - Get pattern by ID
- `POST /api/patterns` - Create new pattern
- `PUT /api/patterns/:id` - Update pattern
- `DELETE /api/patterns/:id` - Delete pattern

### Export
- `GET /api/export/pdf/:id` - Export as PDF
- `GET /api/export/json/:id` - Export as JSON
- `GET /api/export/csv/:id` - Export as CSV

---

## 🎨 UI Components

### TopNavBar
- Logo and branding
- Navigation links
- Search functionality
- User profile

### Sidebar
- Image upload area
- Processing configuration
- Feature extraction toggles
- Run analysis button

### MainViewport
- Image display
- Analysis overlays
- Zoom controls
- Grid and layer toggles

### InsightsPanel
- Complexity score
- Symmetry analysis
- Neural fit status
- Export options

---

## 🚀 Deployment

### Build for Production
```batch
npm run build
```

### Environment Variables
Update `.env` for production:
```env
NODE_ENV=production
PORT=5000
MONGODB_URI=your_production_mongodb_uri
```

### Deploy Options
- **Heroku** - Easy deployment
- **Vercel** - Frontend hosting
- **AWS** - Full control
- **DigitalOcean** - VPS hosting

---

## 📝 License

MIT License - feel free to use for your projects!

---

## 🤝 Contributing

Contributions welcome! Please:
1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

---

## 📞 Support

### Documentation
- [Complete Installation Guide](COMPLETE_INSTALLATION_GUIDE.md)
- [Application Status](APPLICATION_STATUS.md)
- [Start Guide](START_APPLICATION.md)

### Quick Commands
```batch
# Check status
CHECK_REQUIREMENTS.bat

# Install MongoDB
INSTALL_MONGODB.bat

# Start app
npm run dev
```

---

## 🎉 You're All Set!

Your Kolam AI Platform is running at:
- **Frontend:** http://localhost:3000
- **Backend:** http://localhost:5000

**Happy Analyzing! 🎨✨**

---

Made with ❤️ using MERN Stack
