import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';

const Sidebar = () => {
  const location = useLocation();
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [openCategories, setOpenCategories] = useState({
    'Core Pipeline': true,
    'Creative Studio': false,
    'Heritage & Community': false,
    'Advanced Research': false,
  });

  const toggleCategory = (title) => {
    setOpenCategories(prev => ({
      ...prev,
      [title]: !prev[title]
    }));
  };

  const menuCategories = [
    {
      title: 'Core Pipeline',
      items: [
        { path: '/', label: 'Dashboard', icon: 'dashboard' },
        { path: '/upload', label: 'Upload & Preprocess', icon: 'upload_file' },
        { path: '/detect', label: 'Pattern Detection', icon: 'auto_awesome' },
        { path: '/grid', label: 'Grid Analysis', icon: 'grid_on' },
        { path: '/symmetry', label: 'Symmetry Map', icon: 'sync' },
        { path: '/difficulty', label: 'Difficulty Scale', icon: 'bar_chart' },
        { path: '/colors', label: 'Color Palette', icon: 'palette' },
        { path: '/steps', label: 'Chalk Guides', icon: 'format_list_numbered' },
      ]
    },
    {
      title: 'Creative Studio',
      items: [
        { path: '/draw', label: 'Symmetry Canvas', icon: 'brush' },
        { path: '/generate', label: 'AI Generator', icon: 'auto_fix_high' },
        { path: '/3d', label: '3D Preview', icon: 'view_in_ar' },
        { path: '/ar', label: 'AR Try-On', icon: 'camera' },
        { path: '/video', label: 'Video Generator', icon: 'videocam' },
      ]
    },
    {
      title: 'Heritage & Community',
      items: [
        { path: '/history', label: 'Kolam History', icon: 'history_edu' },
        { path: '/gallery', label: 'Community Gallery', icon: 'photo_library' },
      ]
    },
    {
      title: 'Advanced Research',
      items: [
        { path: '/research', label: 'Research Hub', icon: 'biotech' },
      ]
    }
  ];

  return (
    <aside className={`bg-gradient-to-b from-gray-900 via-purple-950 to-fuchsia-950 text-white flex flex-col transition-all duration-300 ${isCollapsed ? 'w-20' : 'w-64'} h-screen overflow-y-auto sticky top-0 z-50`}>
      
      {/* Brand Logo Header */}
      <div className="p-4 flex items-center justify-between border-b border-white/10 sticky top-0 bg-gray-900 z-10">
        {!isCollapsed && (
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-purple-600 via-fuchsia-600 to-pink-600 flex items-center justify-center shadow-lg">
              <span className="material-symbols-outlined text-white text-sm">auto_awesome</span>
            </div>
            <span className="font-extrabold text-white tracking-tight text-lg font-display">
              Kolam <span className="text-purple-400 font-light">Studio</span>
            </span>
          </div>
        )}
        <button
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center transition-all"
        >
          <span className="material-symbols-outlined text-purple-300 text-sm">
            {isCollapsed ? 'chevron_right' : 'chevron_left'}
          </span>
        </button>
      </div>

      {/* Navigation Links list */}
      <nav className="flex-1 p-3 overflow-y-auto overflow-x-hidden space-y-4">
        {menuCategories.map((category, idx) => (
          <div key={idx} className="space-y-1">
            {!isCollapsed && (
              <button 
                onClick={() => toggleCategory(category.title)}
                className="w-full flex items-center justify-between px-3 py-2 text-[10px] font-bold text-slate-400 tracking-widest uppercase hover:text-white transition-colors"
              >
                {category.title}
                <span className="material-symbols-outlined text-xs">
                  {openCategories[category.title] ? 'expand_less' : 'expand_more'}
                </span>
              </button>
            )}
            
            {/* Show items if sidebar is collapsed OR if category is open */}
            {(isCollapsed || openCategories[category.title]) && (
              <div className="space-y-1 mt-1">
                {category.items.map((item) => {
                  const isActive = location.pathname === item.path;
                  return (
                    <Link
                      key={item.path}
                      to={item.path}
                      className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all ${
                        isActive
                          ? 'bg-gradient-to-r from-purple-600/20 to-pink-600/20 border border-purple-500/30 text-purple-300'
                          : 'text-slate-400 hover:text-white hover:bg-white/5 border border-transparent'
                      }`}
                    >
                      <span className={`material-symbols-outlined text-xl ${isActive ? 'text-purple-400' : 'text-slate-400'}`}>
                        {item.icon}
                      </span>
                      {!isCollapsed && (
                        <span className="font-semibold text-sm tracking-wide">
                          {item.label}
                        </span>
                      )}
                    </Link>
                  );
                })}
              </div>
            )}
          </div>
        ))}
      </nav>

      {/* User Profile Block */}
      <div className="p-4 border-t border-white/10">
        <div className={`flex items-center gap-3 p-2.5 rounded-xl bg-white/5 border border-white/5 hover:bg-white/10 cursor-pointer transition-all ${isCollapsed ? 'justify-center' : ''}`}>
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center flex-shrink-0 shadow-lg">
            <span className="material-symbols-outlined text-white text-lg">person</span>
          </div>
          {!isCollapsed && (
            <div className="flex-1 min-w-0">
              <p className="font-bold text-white text-sm truncate">Kolam Researcher</p>
              <p className="text-[10px] text-purple-300 font-mono truncate">SYSTEM_ACTIVE</p>
            </div>
          )}
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
