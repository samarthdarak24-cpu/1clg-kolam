import React, { useState } from 'react';
import { useLocation, Link } from 'react-router-dom';

const TopNavBar = ({ onMenuClick }) => {
  const location = useLocation();
  const [showNotifications, setShowNotifications] = useState(false);

  const getPageTitle = () => {
    const titles = {
      '/': 'Neural Dashboard',
      '/upload': 'Upload & Preprocess Lab',
      '/detect': 'Pattern Detection AI',
      '/steps': 'Chalk Guide Studio',
      '/grid': 'Grid Topology & Analytics',
      '/symmetry': 'Symmetry Maps',
      '/difficulty': 'Complexity & Difficulty AI',
      '/colors': 'Kumkum Palette Extractor',
      '/draw': 'Symmetric Freehand Canvas',
      '/generate': 'Fractal & L-System Generator',
      '/3d': 'Volumetric 3D Studio',
      '/ar': 'Spatial AR Projections',
      '/video': 'Luxury AI Art Reels',
      '/history': 'Heritage & Historical Archive',
      '/gallery': 'Sacred Gallery',
      '/research': 'Central Research Hub',
      '/culture': 'Authenticity Metrics',
      '/xai': 'Explainable AI Analytics',
      '/euler-analytics': 'Euler Graph Analytics',
      '/gnn': 'Graph Neural Network Lab',
      '/restoration': 'AI Heritage Restoration',
      '/procedural': 'Procedural Geometry Engine',
      '/search': 'High-Dimensional Vector Search',
      '/creativity': 'Latent Creativity Controls',
      '/dataset': 'Heritage Dataset Studio',
      '/multiplayer': 'Multiplayer Collab Room'
    };
    return titles[location.pathname] || 'Kolam AI Studio';
  };

  const notifications = [
    { id: 1, text: 'Pattern Detection Pipeline sync complete.', time: '2m ago', type: 'success' },
    { id: 2, text: 'New community challenge opened: Sikku Patterns.', time: '1h ago', type: 'info' },
    { id: 3, text: '3D Volumetric Pedestal updated with gold accents.', time: '3h ago', type: 'info' },
  ];

  return (
    <header className="bg-white/80 backdrop-blur-md border-b border-gray-200/50 px-6 py-4 sticky top-0 z-40">
      <div className="flex items-center justify-between gap-4">
        
        {/* Menu & Brand Title */}
        <div className="flex items-center gap-4">
          <button
            onClick={onMenuClick}
            className="lg:hidden w-10 h-10 rounded-xl bg-gray-100 border border-gray-200 hover:bg-gray-200 flex items-center justify-center transition-all"
          >
            <span className="material-symbols-outlined text-purple-600">menu</span>
          </button>
          
          <div>
            <h2 className="text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-purple-600 via-fuchsia-600 to-pink-600 tracking-tight font-display">
              {getPageTitle()}
            </h2>
            <p className="text-xs text-slate-500 font-mono tracking-wider flex items-center gap-1.5 uppercase mt-0.5">
              <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></span>
              Universal Pipeline • Active
            </p>
          </div>
        </div>

        {/* Center Search Bar */}
        <div className="hidden md:flex items-center gap-2 px-4 py-2 bg-slate-50 rounded-full border border-slate-200 w-80 focus-within:border-purple-400 focus-within:ring-2 focus-within:ring-purple-200/50 transition-all">
          <span className="material-symbols-outlined text-slate-400 text-sm">search</span>
          <input 
            type="text" 
            placeholder="Search features or research modules..." 
            className="bg-transparent border-none outline-none text-xs w-full text-slate-700 placeholder-slate-400 font-sans" 
          />
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-3 relative">
          
          {/* Quick Upload Button */}
          <Link 
            to="/upload" 
            className="hidden sm:flex items-center gap-1.5 px-4 py-2 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white rounded-full text-xs font-bold shadow-md transition-all hover:scale-[1.02]"
          >
            <span className="material-symbols-outlined text-sm">cloud_upload</span>
            Upload
          </Link>

          {/* Interactive Notifications Indicator */}
          <button 
            onClick={() => setShowNotifications(!showNotifications)}
            className="w-10 h-10 rounded-xl bg-slate-50 border border-slate-200 hover:bg-slate-100 flex items-center justify-center relative transition-all"
          >
            <span className="material-symbols-outlined text-slate-600">notifications</span>
            <span className="absolute top-2.5 right-2.5 w-2 h-2 bg-purple-500 rounded-full"></span>
          </button>

          {/* Notifications Dropdown */}
          {showNotifications && (
            <div className="absolute right-0 top-12 w-80 bg-white rounded-2xl border border-gray-100 shadow-2xl p-4 z-50 animate-slide-up">
              <div className="flex justify-between items-center mb-3 pb-2 border-b border-gray-100">
                <span className="font-bold text-xs text-slate-800 uppercase tracking-wider">Notifications</span>
                <span className="text-[10px] text-purple-600 font-bold hover:underline cursor-pointer">Mark all read</span>
              </div>
              <div className="space-y-3">
                {notifications.map((notif) => (
                  <div key={notif.id} className="flex gap-2.5 text-xs text-slate-600 p-2 hover:bg-slate-50 rounded-xl transition-all">
                    <span className={`material-symbols-outlined text-sm mt-0.5 ${notif.type === 'success' ? 'text-green-500' : 'text-purple-500'}`}>
                      {notif.type === 'success' ? 'check_circle' : 'info'}
                    </span>
                    <div className="flex-1 min-w-0">
                      <p className="leading-normal">{notif.text}</p>
                      <span className="text-[9px] text-slate-400 font-mono mt-1 block">{notif.time}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Settings Control Panel */}
          <button className="w-10 h-10 rounded-xl bg-slate-50 border border-slate-200 hover:bg-slate-100 flex items-center justify-center transition-all">
            <span className="material-symbols-outlined text-slate-600">settings</span>
          </button>
          
        </div>
      </div>
    </header>
  );
};

export default TopNavBar;
