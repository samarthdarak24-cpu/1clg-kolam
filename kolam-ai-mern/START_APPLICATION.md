# 🚀 Kolam AI - MERN Stack Application

## ✅ Installation Complete!

Your professional Kolam AI Pattern Analysis Platform is ready to run!

---

## 📋 What's Installed

### Backend (Express + Node.js)
- ✅ Express.js server
- ✅ MongoDB integration (Mongoose)
- ✅ File upload handling (Multer)
- ✅ CORS enabled
- ✅ API routes for analysis, patterns, and export

### Frontend (React + Tailwind CSS)
- ✅ React 18.2.0
- ✅ React Router DOM
- ✅ Axios for API calls
- ✅ Tailwind CSS for styling
- ✅ Professional UI components
- ✅ Material Symbols icons

---

## 🎯 Quick Start

### Option 1: Run Both Servers Together (Recommended)
```bash
npm run dev
```
This starts:
- Backend server on `http://localhost:5000`
- Frontend React app on `http://localhost:3000`

### Option 2: Run Servers Separately

**Terminal 1 - Backend:**
```bash
npm run server
```

**Terminal 2 - Frontend:**
```bash
npm run client
```

---

## 🌐 Access the Application

Once started, open your browser and go to:
```
http://localhost:3000
```

The React app will automatically proxy API requests to the backend server.

---

## 📁 Project Structure

```
kolam-ai-mern/
├── client/                    # React Frontend
│   ├── public/
│   ├── src/
│   │   ├── components/       # UI Components
│   │   │   ├── TopNavBar.jsx
│   │   │   ├── Sidebar.jsx
│   │   │   ├── MainViewport.jsx
│   │   │   └── InsightsPanel.jsx
│   │   ├── services/         # API Services
│   │   │   └── api.js
│   │   ├── App.js
│   │   ├── index.js
│   │   └── index.css
│   ├── package.json
│   └── tailwind.config.js
│
├── routes/                    # Backend API Routes
│   ├── analysis.js           # Image analysis endpoints
│   ├── patterns.js           # Pattern CRUD operations
│   └── export.js             # Export functionality
│
├── models/                    # MongoDB Models
│   └── Pattern.js
│
├── uploads/                   # Uploaded images storage
│
├── server.js                  # Express server
├── package.json
└── .env                       # Environment variables
```

---

## 🎨 Features

### 1. **Professional UI Design**
- Clean, modern interface with Tailwind CSS
- Glass-morphism effects
- Material Symbols icons
- Responsive layout

### 2. **Image Upload & Analysis**
- Drag & drop image upload
- Support for PNG, JPG, RAW formats
- Real-time analysis visualization
- Interactive viewport controls (zoom, grid, layers)

### 3. **Configuration Panel**
- Base filter selection (Sobel, Gaussian, Canny, Neural Style Transfer)
- Edge sensitivity slider
- Noise suppression control
- Feature extraction toggles (Symmetry, Fractal, Color Histogram)

### 4. **Analysis Insights**
- Complexity Score (0-10 scale)
- Symmetry Analysis
- Neural Fit matching
- Pattern database comparison

### 5. **Export Options**
- PDF Analysis Reports
- JSON/CSV Raw Data Export

---

## ⚙️ Configuration

### Environment Variables (.env)
```
PORT=5000
MONGODB_URI=mongodb://localhost:27017/kolam-ai
NODE_ENV=development
```

### MongoDB Setup
**Important:** You need MongoDB installed and running.

**Install MongoDB:**
- Download from: https://www.mongodb.com/try/download/community
- Or use MongoDB Atlas (cloud): https://www.mongodb.com/cloud/atlas

**Start MongoDB:**
```bash
mongod
```

---

## 🔧 Available Scripts

### Root Directory
- `npm run dev` - Run both frontend and backend concurrently
- `npm run server` - Run backend only (with nodemon)
- `npm run client` - Run frontend only
- `npm start` - Run backend in production mode
- `npm run build` - Build React app for production
- `npm run install-all` - Install all dependencies (root + client)

### Client Directory
- `npm start` - Start React development server
- `npm run build` - Build for production
- `npm test` - Run tests

---

## 🐛 Troubleshooting

### Port Already in Use
If port 3000 or 5000 is already in use:
1. Change PORT in `.env` file for backend
2. React will automatically suggest another port

### MongoDB Connection Error
```
❌ MongoDB Connection Error
```
**Solution:** Make sure MongoDB is installed and running:
```bash
mongod
```

### Module Not Found Errors
**Solution:** Reinstall dependencies:
```bash
npm run install-all
```

---

## 📦 Dependencies

### Backend
- express: ^4.18.2
- mongoose: ^8.0.0
- cors: ^2.8.5
- dotenv: ^16.3.1
- multer: ^1.4.5-lts.1
- body-parser: ^1.20.2

### Frontend
- react: ^18.2.0
- react-dom: ^18.2.0
- react-router-dom: ^6.20.0
- axios: ^1.6.2
- tailwindcss: ^3.3.6

---

## 🚀 Next Steps

1. **Start MongoDB** (if not already running)
2. **Run the application:**
   ```bash
   npm run dev
   ```
3. **Open browser:** http://localhost:3000
4. **Upload a Kolam image** and click "Run Analysis"
5. **Explore the insights** and export results

---

## 📝 Notes

- The current analysis implementation returns mock data
- To add real image processing, integrate OpenCV or similar libraries
- MongoDB is optional for basic functionality but required for saving patterns
- All uploaded images are stored in the `uploads/` directory

---

## 🎉 Enjoy Your Kolam AI Platform!

For questions or issues, check the console logs in both terminal windows.

**Happy Analyzing! 🎨✨**
