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
        { 
          path: '/detect', 
          label: 'Pattern Detection', 
          icon: 'auto_awesome',
          subItems: [
            { path: '/detect?tab=detection', label: 'Detection Overlay', icon: 'center_focus_strong' },
            { path: '/detect?tab=classification', label: 'Classification', icon: 'category' },
            { path: '/detect?tab=contours', label: 'Contour Analysis', icon: 'gesture' },
            { path: '/detect?tab=yolov8_model', label: 'YOLOv8 Network Layers', icon: 'layers' },
          ]
        },
        { 
          path: '/grid', 
          label: 'Grid Analysis', 
          icon: 'grid_on',
          subItems: [
            { path: '/grid?tab=detect', label: 'Grid Scanner', icon: 'radar' },
            { path: '/grid?tab=config', label: 'Grid Configurator', icon: 'tune' },
            { path: '/grid?tab=graph', label: 'Connectivity Graph', icon: 'hub' },
            { path: '/grid?tab=euler', label: 'Eulerian Stats', icon: 'account_tree' },
          ]
        },
        { 
          path: '/symmetry', 
          label: 'Symmetry Map', 
          icon: 'sync',
          subItems: [
            { path: '/symmetry?tab=axes', label: 'Axes of Symmetry', icon: 'grid_goldenratio' },
            { path: '/symmetry?tab=editor', label: 'Symmetry Mirror Editor', icon: 'auto_draw_solid' },
            { path: '/symmetry?tab=score', label: 'Alignment Grader', icon: 'speed' },
            { path: '/symmetry?tab=deviations', label: 'Deviation Heatmap', icon: 'brightness_high' },
          ]
        },
        { 
          path: '/difficulty', 
          label: 'Difficulty Scale', 
          icon: 'bar_chart',
          subItems: [
            { path: '/difficulty?tab=meter', label: 'Difficulty Grading', icon: 'speed' },
            { path: '/difficulty?tab=config', label: 'Custom Grader', icon: 'tune' },
            { path: '/difficulty?tab=curve', label: 'Learning Curve Advice', icon: 'school' },
            { path: '/difficulty?tab=recommendations', label: 'Practice Paths', icon: 'auto_stories' },
          ]
        },
        { 
          path: '/colors', 
          label: 'Color Palette', 
          icon: 'palette',
          subItems: [
            { path: '/colors?tab=extractor', label: 'Palette Swatches', icon: 'colorize' },
            { path: '/colors?tab=traditional', label: 'Pigment Powder Mixer', icon: 'biotech' },
            { path: '/colors?tab=contrast', label: 'Contrast Checker', icon: 'contrast' },
            { path: '/colors?tab=traditional_symbolism', label: 'Cultural Symbolism', icon: 'auto_stories' },
          ]
        },
        { 
          path: '/steps', 
          label: 'Chalk Guides', 
          icon: 'format_list_numbered',
          subItems: [
            { path: '/steps?tab=play', label: 'Guided Player', icon: 'play_circle' },
            { path: '/steps?tab=sandbox', label: 'Sandbox Canvas', icon: 'brush' },
            { path: '/steps?tab=pdf', label: 'Printable PDF', icon: 'picture_as_pdf' },
            { path: '/steps?tab=chalk_mix', label: 'Chalk Mixer Simulator', icon: 'biotech' },
          ]
        },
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
                  const isCurrentPath = location.pathname === item.path;
                  const isParentActive = isCurrentPath || (item.subItems && location.pathname === item.path);
                  
                  return (
                    <div key={item.path} className="space-y-1">
                      <Link
                        to={item.path}
                        className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl transition-all ${
                          isParentActive
                            ? 'bg-gradient-to-r from-purple-600/20 to-pink-600/20 border border-purple-500/30 text-purple-300 font-bold'
                            : 'text-slate-400 hover:text-white hover:bg-white/5 border border-transparent'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <span className={`material-symbols-outlined text-xl ${isParentActive ? 'text-purple-400' : 'text-slate-400'}`}>
                            {item.icon}
                          </span>
                          {!isCollapsed && (
                            <span className="font-semibold text-sm tracking-wide">
                              {item.label}
                            </span>
                          )}
                        </div>
                        {item.subItems && !isCollapsed && (
                          <span className="material-symbols-outlined text-[16px] text-purple-400 opacity-60">
                            {isParentActive ? 'expand_less' : 'expand_more'}
                          </span>
                        )}
                      </Link>
                      
                      {/* Subfeatures Collapsible Accordion */}
                      {item.subItems && isParentActive && !isCollapsed && (
                        <div className="pl-4 pr-1 py-1 space-y-1 border-l border-purple-500/20 ml-5">
                          {item.subItems.map((sub) => {
                            const subSearch = sub.path.substring(sub.path.indexOf('?'));
                            const isSubActive = location.search === subSearch || (!location.search && subSearch === '?tab=detection') || (!location.search && subSearch === '?tab=detect') || (!location.search && subSearch === '?tab=axes') || (!location.search && subSearch === '?tab=meter') || (!location.search && subSearch === '?tab=extractor') || (!location.search && subSearch === '?tab=play');
                            
                            return (
                              <Link
                                key={sub.path}
                                to={sub.path}
                                className={`w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs transition-all ${
                                  isSubActive
                                    ? 'bg-purple-600/10 text-purple-300 font-bold border-l-2 border-purple-500'
                                    : 'text-slate-400 hover:text-white hover:bg-white/5'
                                }`}
                              >
                                <span className={`material-symbols-outlined text-[14px] ${isSubActive ? 'text-purple-400' : 'text-slate-500'}`}>
                                  {sub.icon || 'circle'}
                                </span>
                                <span className="truncate">{sub.label}</span>
                              </Link>
                            );
                          })}
                        </div>
                      )}
                    </div>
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
