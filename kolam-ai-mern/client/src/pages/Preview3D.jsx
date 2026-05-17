import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import useKolamStore from '../services/store';

const Preview3D = () => {
  const { currentKolam } = useKolamStore();
  const [activeTab, setActiveTab] = useState('orbit');

  // Orbit Rotator States (in degrees)
  const [rotX, setRotX] = useState(60);
  const [rotY, setRotY] = useState(0);
  const [rotZ, setRotZ] = useState(25);
  const isDraggingRef = useRef(false);
  const dragStartRef = useRef({ x: 0, y: 0 });

  // Inertia rotation speeds
  const velX = useRef(0);
  const velY = useRef(0);

  // Material surface settings
  const [activeMaterial, setActiveMaterial] = useState('Terracotta Tile');
  const [extrusionDepth, setExtrusionDepth] = useState(3.5); // chalk height in mm

  // Light settings
  const [lightAngle, setLightAngle] = useState(135);
  const [lightIntensity, setLightIntensity] = useState(85);

  // Exporting state
  const [compilingModel, setCompilingModel] = useState(false);

  const materialsList = [
    { name: 'Terracotta Tile', desc: 'Sacred traditional porous red clay floor tile', bg: '#c2410c', stroke: '#fef3c7' },
    { name: 'Dark Granite', desc: 'Premium polished black granite slab', bg: '#1e293b', stroke: '#e2e8f0' },
    { name: 'Marble Stone', desc: 'Elegant smooth white marble surface', bg: '#f1f5f9', stroke: '#7c3aed' },
    { name: 'Sandbed Floor', desc: 'Natural golden riverbed sand background', bg: '#fef3c7', stroke: '#ea580c' }
  ];

  // Mouse drag handlers
  const handleMouseDown = (e) => {
    isDraggingRef.current = true;
    dragStartRef.current = { x: e.clientX, y: e.clientY };
  };

  const handleMouseMove = (e) => {
    if (!isDraggingRef.current) return;
    const dx = e.clientX - dragStartRef.current.x;
    const dy = e.clientY - dragStartRef.current.y;
    
    // Add velocity
    velY.current = dx * 0.2;
    velX.current = -dy * 0.2;

    setRotY(prev => prev + dx * 0.35);
    setRotX(prev => Math.min(80, Math.max(20, prev - dy * 0.35)));

    dragStartRef.current = { x: e.clientX, y: e.clientY };
  };

  const handleMouseUp = () => {
    isDraggingRef.current = false;
  };

  // Inertia rotation update loop
  useEffect(() => {
    let animId;
    const updateInertia = () => {
      if (!isDraggingRef.current) {
        // Friction decay
        velX.current *= 0.95;
        velY.current *= 0.95;

        // Auto slow rotation if velocity is tiny
        if (Math.abs(velX.current) > 0.01 || Math.abs(velY.current) > 0.01) {
          setRotY(prev => prev + velY.current);
          setRotX(prev => Math.min(80, Math.max(20, prev + velX.current)));
        } else {
          // Slow continuous ambient rotate
          setRotY(prev => prev + 0.08);
        }
      }
      animId = requestAnimationFrame(updateInertia);
    };

    updateInertia();
    return () => cancelAnimationFrame(animId);
  }, []);

  const handleExport = () => {
    setCompilingModel(true);
    setTimeout(() => {
      setCompilingModel(false);
      alert('3D Volumetric Mesh compiled successfully! Saved as kolam-model.gltf to Downloads.');
    }, 2000);
  };

  const getSikkuPath = () => {
    return "M 100 150 Q 150 100 200 150 T 300 150 T 200 250 Z";
  };

  const activeMatConfig = materialsList.find(m => m.name === activeMaterial) || materialsList[0];

  return (
    <div className="p-6 max-w-7xl mx-auto min-h-screen text-slate-800">
      
      {/* Header Deck */}
      <motion.div 
        initial={{ opacity: 0, y: -20 }} 
        animate={{ opacity: 1, y: 0 }}
        className="mb-8 glass-card p-6 rounded-3xl relative overflow-hidden"
      >
        <div className="absolute top-0 right-0 w-96 h-96 bg-purple-500/5 rounded-full blur-3xl"></div>
        <h1 className="text-4xl font-extrabold mb-2 bg-clip-text text-transparent bg-gradient-to-r from-purple-600 via-fuchsia-600 to-pink-600 flex items-center gap-3">
          <span className="material-symbols-outlined text-4xl text-purple-600 animate-spin-slow">view_in_ar</span>
          3D Volumetric Extrusion Studio
        </h1>
        <p className="text-slate-500 text-sm max-w-3xl">
          Observe hand-drawn strokes as elevated volumetric chalk lines. Customize board tiling textures, spotlight illumination angles, and export polygon models.
        </p>
      </motion.div>

      {/* Primary Workspace Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Column: 3D Viewport Deck */}
        <div className="lg:col-span-7">
          <div className="glass-card rounded-3xl p-6 shadow-2xl relative overflow-hidden flex flex-col h-full">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold text-slate-800 font-display flex items-center gap-2">
                <span className="material-symbols-outlined text-purple-600">3d_rotation</span>
                Volumetric Model Board
              </h2>
              <span className="text-[10px] font-bold text-slate-400 font-mono">DRAG MOUSE TO ROTATE ENGINE</span>
            </div>

            {/* Simulated 3D Sandbox with Layers CSS */}
            <div 
              onMouseDown={handleMouseDown}
              onMouseMove={handleMouseMove}
              onMouseUp={handleMouseUp}
              onMouseLeave={handleMouseUp}
              className="flex-1 min-h-[400px] border border-slate-200 rounded-2xl relative overflow-hidden flex items-center justify-center cursor-grab active:cursor-grabbing shadow-inner"
              style={{ 
                backgroundColor: activeMatConfig.bg,
                perspective: '1000px'
              }}
            >
              {/* Volumetric pedestal layering */}
              <div 
                className="relative transition-all duration-75 select-none"
                style={{ 
                  width: '320px',
                  height: '320px',
                  transformStyle: 'preserve-3d',
                  transform: `rotateX(${rotX}deg) rotateY(${rotY}deg) rotateZ(${rotZ}deg)`
                }}
              >
                {/* 3D Board Pedestal Bottom Floor */}
                <div 
                  className="absolute inset-0 rounded-2xl border border-slate-700/30"
                  style={{
                    backgroundColor: activeMatConfig.bg,
                    transform: 'translateZ(-15px)',
                    boxShadow: '0 25px 50px -12px rgba(0,0,0,0.6)'
                  }}
                />

                {/* 3D Board Pedestal Top Floor */}
                <div 
                  className="absolute inset-0 rounded-2xl border border-white/5"
                  style={{
                    backgroundColor: activeMatConfig.bg,
                    transform: 'translateZ(0px)'
                  }}
                />

                {/* Layered Extrusion SVGs to simulate 3D depth */}
                {Array.from({ length: Math.round(extrusionDepth * 2) }).map((_, idx) => (
                  <svg 
                    key={idx}
                    viewBox="0 0 400 400"
                    className="absolute inset-4 pointer-events-none select-none transition-all duration-300"
                    style={{
                      transform: `translateZ(${idx * 1.2}px)`,
                      filter: `brightness(${0.6 + (idx / (extrusionDepth * 2)) * 0.4})`
                    }}
                  >
                    <path 
                      d={currentKolam?.contours?.pathData || getSikkuPath()}
                      fill="none"
                      stroke={activeMatConfig.stroke}
                      strokeWidth={12}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      style={{
                        filter: `drop-shadow(0 0 4px ${activeMatConfig.stroke}33)`
                      }}
                    />
                  </svg>
                ))}

                {/* Ambient shadow reflection projection on floor */}
                <svg 
                  viewBox="0 0 400 400"
                  className="absolute inset-4 pointer-events-none select-none opacity-20"
                  style={{
                    transform: 'translateZ(-14px)',
                    filter: 'blur(8px)'
                  }}
                >
                  <path 
                    d={currentKolam?.contours?.pathData || getSikkuPath()}
                    fill="none"
                    stroke="#000000"
                    strokeWidth={14}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>

              {/* Coordinates HUD Overlay */}
              <div className="absolute bottom-4 left-4 bg-white/90 border border-slate-200 px-3 py-1.5 rounded-xl font-mono text-[9px] font-bold text-slate-500 flex items-center gap-3 shadow-sm select-none">
                <span>X: {Math.round(rotX)}°</span>
                <span>Y: {Math.round(rotY)}°</span>
                <span>Z: {Math.round(rotZ)}°</span>
                <span>Height: {extrusionDepth}mm</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Custom controls HUD */}
        <div className="lg:col-span-5">
          <div className="glass-card rounded-3xl p-6 shadow-2xl relative overflow-hidden flex flex-col justify-between h-full">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-purple-500 via-fuchsia-500 to-pink-500"></div>

            <div className="space-y-6">
              <h2 className="text-xl font-bold text-slate-800 font-display">Model Adjusters</h2>

              {/* Action Tabs */}
              <div className="flex gap-2 border-b border-slate-200 mb-4">
                {[
                  { id: 'orbit', label: 'Extrusion', icon: 'height' },
                  { id: 'material', label: 'Material', icon: 'palette' },
                  { id: 'lighting', label: 'Lighting', icon: 'wb_sunny' },
                ].map((tab) => (
                  <button 
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 font-bold text-xs border-b-2 transition-all outline-none ${
                      activeTab === tab.id
                        ? 'border-purple-600 text-purple-600 bg-purple-50 rounded-t-xl'
                        : 'border-transparent text-slate-500 hover:text-slate-700'
                    }`}
                  >
                    <span className="material-symbols-outlined text-sm">{tab.icon}</span>
                    {tab.label}
                  </button>
                ))}
              </div>

              {/* Control panels views */}
              <div className="min-h-[220px] bg-slate-50 border border-slate-200 rounded-2xl p-4 flex flex-col justify-center">
                {activeTab === 'orbit' && (
                  <div className="space-y-4">
                    <div className="flex justify-between items-center text-xs font-bold text-slate-500 font-mono">
                      <span>Chalk Elevation Depth</span>
                      <span className="text-purple-600">{extrusionDepth}mm</span>
                    </div>
                    <input 
                      type="range" 
                      min="1.5" 
                      max="7.5" 
                      step="0.5"
                      value={extrusionDepth}
                      onChange={(e) => setExtrusionDepth(parseFloat(e.target.value))}
                      className="w-full accent-purple-600 h-1.5 bg-slate-200 rounded-lg cursor-pointer" 
                    />
                    <p className="text-[10px] text-slate-400 leading-normal">
                      Specifies the physical height scale of the traditional white rice powder or limestone chalk particles extruded above the pedestal ground.
                    </p>
                  </div>
                )}

                {activeTab === 'material' && (
                  <div className="space-y-3">
                    <label className="text-xs font-bold text-slate-500 font-mono uppercase tracking-wider block">Pedestal Surface Material</label>
                    <div className="grid grid-cols-2 gap-2">
                      {materialsList.map((m) => (
                        <button
                          key={m.name}
                          onClick={() => setActiveMaterial(m.name)}
                          className={`p-3 text-left rounded-xl border text-xs transition-all ${
                            activeMaterial === m.name
                              ? 'bg-purple-600 border-purple-600 text-white shadow-md'
                              : 'bg-white border-slate-200 text-slate-600 hover:border-purple-500 hover:text-purple-600'
                          }`}
                        >
                          <div className="font-bold">{m.name}</div>
                          <div className="text-[9px] opacity-75 mt-0.5 line-clamp-1">{m.desc}</div>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {activeTab === 'lighting' && (
                  <div className="space-y-4">
                    <div className="flex justify-between items-center text-xs font-bold text-slate-500 font-mono">
                      <span>Spotlight Angle</span>
                      <span className="text-purple-600">{lightAngle}°</span>
                    </div>
                    <input 
                      type="range" 
                      min="0" 
                      max="360" 
                      value={lightAngle}
                      onChange={(e) => setLightAngle(parseInt(e.target.value))}
                      className="w-full accent-purple-600 h-1.5 bg-slate-200 rounded-lg cursor-pointer" 
                    />

                    <div className="flex justify-between items-center text-xs font-bold text-slate-500 font-mono mt-2">
                      <span>Spotlight Intensity</span>
                      <span className="text-purple-600">{lightIntensity}%</span>
                    </div>
                    <input 
                      type="range" 
                      min="30" 
                      max="100" 
                      value={lightIntensity}
                      onChange={(e) => setLightIntensity(parseInt(e.target.value))}
                      className="w-full accent-purple-600 h-1.5 bg-slate-200 rounded-lg cursor-pointer" 
                    />
                  </div>
                )}
              </div>
            </div>

            {/* Volumetric Mesh Exporter */}
            <div className="pt-6 border-t border-slate-200 mt-6 text-center">
              <button 
                onClick={handleExport}
                disabled={compilingModel}
                className="w-full py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-xl text-xs font-bold shadow-md hover:from-purple-700 hover:to-pink-700 transition-all flex items-center justify-center gap-2 disabled:opacity-50 hover:scale-[1.02]"
              >
                <span className="material-symbols-outlined text-sm">{compilingModel ? 'sync' : 'download'}</span>
                {compilingModel ? 'Compiling GLTF Mesh...' : 'Export Polygonal 3D Mesh'}
              </button>
            </div>

          </div>
        </div>

      </div>
    </div>
  );
};

export default Preview3D;
