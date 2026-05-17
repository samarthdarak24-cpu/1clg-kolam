# 🎨 Kolam AI Platform - MERN Stack Setup Guide

## 📋 Prerequisites

1. **Node.js** (v18 or higher) - [Download](https://nodejs.org/)
2. **MongoDB** (v6 or higher) - [Download](https://www.mongodb.com/try/download/community)
3. **Git** - [Download](https://git-scm.com/)

## 🚀 Quick Start

### Step 1: Install Node.js
```bash
# Check if Node.js is installed
node --version
npm --version

# If not installed, download from https://nodejs.org/
```

### Step 2: Install MongoDB
```bash
# Download and install MongoDB Community Edition
# Start MongoDB service
mongod --version
```

### Step 3: Install Dependencies
```bash
# Navigate to project directory
cd kolam-ai-mern

# Install backend dependencies
npm install

# Create React app (if not exists)
npx create-react-app client

# Install frontend dependencies
cd client
npm install tailwindcss postcss autoprefixer
npm install react-router-dom axios
npm install @headlessui/react @heroicons/react
npx tailwindcss init -p
```

### Step 4: Configure Tailwind CSS
Edit `client/tailwind.config.js`:
```javascript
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

### Step 5: Start Development Servers
```bash
# Terminal 1 - Start MongoDB
mongod

# Terminal 2 - Start Backend Server
cd kolam-ai-mern
npm run server

# Terminal 3 - Start React Frontend
cd kolam-ai-mern/client
npm start
```

## 🌐 Access the Application

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000
- **MongoDB**: mongodb://localhost:27017

## 📁 Project Structure

```
kolam-ai-mern/
├── client/                 # React Frontend
│   ├── public/
│   ├── src/
│   │   ├── components/    # React Components
│   │   ├── pages/         # Page Components
│   │   ├── services/      # API Services
│   │   ├── App.js
│   │   └── index.js
│   ├── package.json
│   └── tailwind.config.js
├── routes/                # Express Routes
│   ├── analysis.js
│   ├── patterns.js
│   └── export.js
├── models/                # Mongoose Models
│   ├── Pattern.js
│   └── Analysis.js
├── controllers/           # Route Controllers
├── middleware/            # Custom Middleware
├── uploads/               # Uploaded Images
├── server.js              # Express Server
├── package.json
└── .env                   # Environment Variables
```

## 🎨 UI Features

✅ Professional Tailwind CSS Design
✅ Material Symbols Icons
✅ Glass-morphism Effects
✅ Responsive Layout
✅ Dark Mode Support
✅ Smooth Animations
✅ Interactive Components

## 📦 Next Steps

1. Copy the HTML design to React components
2. Implement API endpoints
3. Connect MongoDB
4. Add image processing logic
5. Deploy to production

## 🔧 Troubleshooting

### MongoDB Connection Error
```bash
# Make sure MongoDB is running
mongod --dbpath /path/to/data
```

### Port Already in Use
```bash
# Kill process on port 5000
npx kill-port 5000

# Kill process on port 3000
npx kill-port 3000
```

### Node Modules Issues
```bash
# Clear cache and reinstall
rm -rf node_modules package-lock.json
npm install
```

## 📞 Support

For issues or questions, check the documentation or create an issue.

---

**Version:** 2.4.0  
**Last Updated:** May 17, 2026  
**Status:** 🟢 Ready for Development
