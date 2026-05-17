import React, { useRef, useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import useKolamStore from '../services/store';

const DrawingCanvas = () => {
  const { currentKolam } = useKolamStore();
  const [activeTab, setActiveTab] = useState('canvas'); // canvas, grid, symmetry, library

  // Canvas Core States
  const canvasRef = useRef(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [tool, setTool] = useState('brush'); // brush, eraser
  const [color, setColor] = useState('#7c3aed'); // neon purple/cyan default
  const [brushSize, setBrushSize] = useState(5);
  const [symmetryMode, setSymmetryMode] = useState('radial');

  // History Undo/Redo lists
  const [history, setHistory] = useState([]);
  const [historyStep, setHistoryStep] = useState(-1);

  // Snappable Grid States
  const [showGridOverlay, setShowGridOverlay] = useState(true);
  const [gridRows, setGridRows] = useState(7);
  const [gridCols, setGridCols] = useState(7);
  const [magneticSnap, setMagneticSnap] = useState(true);

  // Saved sketches
  const [savedSketches, setSavedSketches] = useState([]);
  const [gridDots, setGridDots] = useState([]);

  // Sync rows/cols with analyzed object
  useEffect(() => {
    if (currentKolam) {
      setGridRows(currentKolam.dotGrid?.rows || 7);
      setGridCols(currentKolam.dotGrid?.cols || 7);
      setShowGridOverlay(true);
    }
  }, [currentKolam]);

  // Generate grid dot coordinates on canvas size/rows changes
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const cx = canvas.width / 2;
    const cy = canvas.height / 2;
    const spacing = 50;
    const dots = [];

    const startX = cx - ((gridCols - 1) * spacing) / 2;
    const startY = cy - ((gridRows - 1) * spacing) / 2;

    for (let r = 0; r < gridRows; r++) {
      for (let c = 0; c < gridCols; c++) {
        dots.push({
          x: startX + c * spacing,
          y: startY + r * spacing
        });
      }
    }
    setGridDots(dots);
  }, [gridRows, gridCols]);

  // Initializing canvas
  useEffect(() => {
    if (activeTab === 'library') return;
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    
    // Only clear and save default state if history is empty
    if (history.length === 0) {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      saveToHistory();
    } else {
      // Reload current step
      loadFromHistory(historyStep);
    }

    const saved = localStorage.getItem('kolam_saved_sketches');
    if (saved) {
      try { setSavedSketches(JSON.parse(saved)); } catch(e){}
    }
  }, [activeTab]);

  const saveToHistory = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const imageData = canvas.toDataURL();
    const newHistory = history.slice(0, historyStep + 1);
    newHistory.push(imageData);
    setHistory(newHistory);
    setHistoryStep(newHistory.length - 1);
  };

  const undo = () => {
    if (historyStep > 0) {
      const targetStep = historyStep - 1;
      setHistoryStep(targetStep);
      loadFromHistory(targetStep);
    }
  };

  const redo = () => {
    if (historyStep < history.length - 1) {
      const targetStep = historyStep + 1;
      setHistoryStep(targetStep);
      loadFromHistory(targetStep);
    }
  };

  const loadFromHistory = (stepIndex) => {
    const canvas = canvasRef.current;
    if (!canvas || stepIndex < 0 || !history[stepIndex]) return;
    const ctx = canvas.getContext('2d');
    const img = new Image();
    img.src = history[stepIndex];
    img.onload = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0);
    };
  };

  // Snapping calculations
  const snapToGrid = (x, y) => {
    if (!magneticSnap || gridDots.length === 0) return { x, y };
    let bestDot = gridDots[0];
    let bestDist = Math.hypot(x - bestDot.x, y - bestDot.y);

    for (let i = 1; i < gridDots.length; i++) {
      const dist = Math.hypot(x - gridDots[i].x, y - gridDots[i].y);
      if (dist < bestDist) {
        bestDist = dist;
        bestDot = gridDots[i];
      }
    }
    return bestDist < 25 ? { x: bestDot.x, y: bestDot.y } : { x, y };
  };

  const getCoordinates = (e) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    return snapToGrid(x, y);
  };

  // Render guiding grid overlay dots directly on top
  useEffect(() => {
    if (activeTab === 'library' || !showGridOverlay) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    const redrawAll = () => {
      // Draw grid dots
      ctx.fillStyle = 'rgba(124, 58, 237, 0.4)';
      gridDots.forEach(dot => {
        ctx.beginPath();
        ctx.arc(dot.x, dot.y, 4, 0, Math.PI * 2);
        ctx.fill();
      });
    };

    // Trigger grid refresh periodically
    const timer = setInterval(redrawAll, 500);
    return () => clearInterval(timer);
  }, [gridDots, showGridOverlay, activeTab]);

  const startDrawing = (e) => {
    setIsDrawing(true);
    const { x, y } = getCoordinates(e);
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    
    ctx.strokeStyle = tool === 'eraser' ? '#ffffff' : color;
    ctx.lineWidth = brushSize;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    ctx.beginPath();
    ctx.moveTo(x, y);
  };

  const drawSymmetricPoints = (x, y, lastX, lastY) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const cx = canvas.width / 2;
    const cy = canvas.height / 2;

    ctx.strokeStyle = tool === 'eraser' ? '#ffffff' : color;
    ctx.lineWidth = brushSize;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    if (symmetryMode === 'radial') {
      const folds = 8;
      for (let i = 0; i < folds; i++) {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate((i * 2 * Math.PI) / folds);
        ctx.translate(-cx, -cy);

        ctx.beginPath();
        ctx.moveTo(lastX, lastY);
        ctx.lineTo(x, y);
        ctx.stroke();

        ctx.restore();
      }
    } else if (symmetryMode === 'mirror') {
      // Draw standard reflection across vertical axis
      const reflectX = cx + (cx - x);
      const reflectLastX = cx + (cx - lastX);

      ctx.beginPath();
      ctx.moveTo(lastX, lastY);
      ctx.lineTo(x, y);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(reflectLastX, lastY);
      ctx.lineTo(reflectX, y);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.moveTo(lastX, lastY);
      ctx.lineTo(x, y);
      ctx.stroke();
    }
  };

  const lastCoords = useRef({ x: 0, y: 0 });

  const handleMouseDown = (e) => {
    const coords = getCoordinates(e);
    lastCoords.current = coords;
    startDrawing(e);
  };

  const handleMouseMove = (e) => {
    if (!isDrawing) return;
    const coords = getCoordinates(e);
    drawSymmetricPoints(coords.x, coords.y, lastCoords.current.x, lastCoords.current.y);
    lastCoords.current = coords;
  };

  const handleMouseUp = () => {
    if (isDrawing) {
      setIsDrawing(false);
      saveToHistory();
    }
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    saveToHistory();
  };

  const saveSketch = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dataUrl = canvas.toDataURL();
    const newSketch = {
      id: Date.now(),
      image: dataUrl,
      time: new Date().toLocaleTimeString(),
      date: new Date().toLocaleDateString()
    };
    const updated = [newSketch, ...savedSketches];
    setSavedSketches(updated);
    localStorage.setItem('kolam_saved_sketches', JSON.stringify(updated));
    alert('Sketch saved successfully to your library!');
  };

  const deleteSketch = (id) => {
    const updated = savedSketches.filter(s => s.id !== id);
    setSavedSketches(updated);
    localStorage.setItem('kolam_saved_sketches', JSON.stringify(updated));
  };

  const exportPNG = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const link = document.createElement('a');
    link.download = 'my-kolam-drawing.png';
    link.href = canvas.toDataURL();
    link.click();
  };

  const loadSavedToCanvas = (imageSrc) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const img = new Image();
    img.src = imageSrc;
    img.onload = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0);
      saveToHistory();
    };
  };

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
          <span className="material-symbols-outlined text-4xl text-purple-600">brush</span>
          Symmetric Freehand Canvas Studio
        </h1>
        <p className="text-slate-500 text-sm max-w-3xl">
          Sketch classical motifs with instant multi-axis reflection mirrors. Unlock precision alignment using our magnetic grid snapping engine.
        </p>
      </motion.div>

      {/* Tab Navigation */}
      <div className="mb-6 flex flex-wrap gap-2 border-b border-slate-200">
        {[
          { id: 'canvas', label: 'Canvas Studio', icon: 'palette' },
          { id: 'grid', label: 'Dot Grid Guide', icon: 'apps' },
          { id: 'symmetry', label: 'Symmetry Mirror', icon: 'auto_awesome' },
          { id: 'library', label: 'Sketch Library', icon: 'folder_open' },
        ].map((tab) => (
          <button 
            key={tab.id} 
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-2 px-6 py-3 font-bold text-sm transition-all border-b-2 outline-none ${
              activeTab === tab.id
                ? 'border-purple-600 text-purple-600 bg-purple-50 rounded-t-xl'
                : 'border-transparent text-slate-500 hover:text-slate-700'
            }`}
          >
            <span className="material-symbols-outlined text-lg">{tab.icon}</span>
            {tab.label}
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        
        {/* DRAWING WORKSPACE (Visible on Studio, Grid guide and Symmetry tabs) */}
        {activeTab !== 'library' && (
          <motion.div 
            key="workspace"
            initial={{ opacity: 0, y: 15 }} 
            animate={{ opacity: 1, y: 0 }} 
            exit={{ opacity: 0, y: -15 }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-8"
          >
            {/* Left Column: Drawing Board Viewport */}
            <div className="lg:col-span-7 glass-card rounded-3xl p-6 shadow-xl relative overflow-hidden flex flex-col justify-between">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-bold text-slate-800 font-display">Premium Canvas Studio</h2>
                <div className="flex gap-1.5 shadow-sm rounded-lg bg-slate-100 p-1 border border-slate-200">
                  <button 
                    onClick={undo} 
                    disabled={historyStep <= 0}
                    className="w-8 h-8 rounded bg-white hover:bg-slate-50 disabled:opacity-40 flex items-center justify-center transition-all"
                    title="Undo"
                  >
                    <span className="material-symbols-outlined text-sm text-slate-600">undo</span>
                  </button>
                  <button 
                    onClick={redo} 
                    disabled={historyStep >= history.length - 1}
                    className="w-8 h-8 rounded bg-white hover:bg-slate-50 disabled:opacity-40 flex items-center justify-center transition-all"
                    title="Redo"
                  >
                    <span className="material-symbols-outlined text-sm text-slate-600">redo</span>
                  </button>
                </div>
              </div>
              
              <div className="relative rounded-2xl overflow-hidden border border-slate-200 bg-white p-1 aspect-square max-h-[420px] mx-auto cursor-crosshair w-full flex items-center justify-center shadow-inner">
                <canvas 
                  ref={canvasRef} 
                  width={400}
                  height={400}
                  onMouseDown={handleMouseDown}
                  onMouseMove={handleMouseMove}
                  onMouseUp={handleMouseUp}
                  onMouseLeave={handleMouseUp}
                  className="w-full h-full rounded-xl bg-white"
                />
              </div>

              <div className="mt-4 flex items-center justify-between text-[10px] font-bold text-slate-400 font-mono">
                <span>ACTIVE SYSTEM</span>
                <span>GRID: {gridRows}x{gridCols} • SNAP: {magneticSnap ? 'ON' : 'OFF'}</span>
              </div>
            </div>

            {/* Right Column: Settings Adjuster Panel based on active tab selection */}
            <div className="lg:col-span-5 space-y-6">
              
              {/* Tab 1: Canvas Tools Settings */}
              {activeTab === 'canvas' && (
                <div className="glass-card rounded-3xl p-6 shadow-xl space-y-6">
                  <h2 className="text-xl font-bold text-slate-800 font-display">Drawing Tools</h2>

                  {/* Brush Type Selector */}
                  <div className="flex gap-2 p-1 bg-slate-100 border border-slate-200 rounded-xl">
                    {[
                      { id: 'brush', label: 'Ink Brush', icon: 'brush' },
                      { id: 'eraser', label: 'Eraser Tip', icon: 'ink_eraser' }
                    ].map((item) => (
                      <button
                        key={item.id}
                        onClick={() => setTool(item.id)}
                        className={`flex-1 py-2.5 px-3 rounded-lg font-bold text-xs flex items-center justify-center gap-1.5 transition-all ${
                          tool === item.id 
                            ? 'bg-purple-600 text-white shadow-md' 
                            : 'text-slate-600 hover:bg-white/50'
                        }`}
                      >
                        <span className="material-symbols-outlined text-sm">{item.icon}</span>
                        {item.label}
                      </button>
                    ))}
                  </div>

                  {/* Brush presets thickness */}
                  <div className="space-y-3">
                    <div className="flex justify-between items-center text-xs font-bold text-slate-500 font-mono uppercase tracking-wider">
                      <span>Brush Thickness</span>
                      <span className="text-purple-600">{brushSize}px</span>
                    </div>
                    <input 
                      type="range" 
                      min="2" 
                      max="15" 
                      value={brushSize}
                      onChange={(e) => setBrushSize(parseInt(e.target.value))}
                      className="w-full accent-purple-600 h-1.5 bg-slate-200 rounded-lg cursor-pointer" 
                    />
                  </div>

                  {/* Color Preset Palette */}
                  {tool !== 'eraser' && (
                    <div className="space-y-3">
                      <label className="text-xs font-bold text-slate-500 font-mono uppercase tracking-wider block">Neon Brush Color</label>
                      <div className="flex gap-2 flex-wrap">
                        {['#7c3aed', '#db2777', '#ea580c', '#16a34a', '#06b6d4', '#0f172a'].map((hex) => (
                          <button 
                            key={hex}
                            onClick={() => setColor(hex)}
                            className={`w-9 h-9 rounded-xl transition-all hover:scale-110 shadow-sm border ${
                              color === hex ? 'border-purple-500 ring-2 ring-purple-200/50' : 'border-slate-200'
                            }`}
                            style={{ backgroundColor: hex }}
                          />
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Bottom Action buttons */}
                  <div className="pt-4 border-t border-slate-100 space-y-2">
                    <div className="flex gap-2">
                      <button 
                        onClick={clearCanvas} 
                        className="flex-1 py-2.5 bg-slate-100 border border-slate-200 hover:bg-slate-200 text-slate-600 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5"
                      >
                        <span className="material-symbols-outlined text-sm">delete</span>
                        Clear Board
                      </button>
                      <button 
                        onClick={exportPNG} 
                        className="flex-1 py-2.5 bg-slate-100 border border-slate-200 hover:bg-slate-200 text-slate-600 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5"
                      >
                        <span className="material-symbols-outlined text-sm">download</span>
                        Export (PNG)
                      </button>
                    </div>

                    <button 
                      onClick={saveSketch} 
                      className="w-full py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-xl text-xs font-bold shadow-md hover:from-purple-700 hover:to-pink-700 transition-all hover:scale-[1.01] flex items-center justify-center gap-1.5"
                    >
                      <span className="material-symbols-outlined text-sm">save</span>
                      Save sketch to library
                    </button>
                  </div>
                </div>
              )}

              {/* Tab 2: Dot Grid Guide Settings */}
              {activeTab === 'grid' && (
                <div className="glass-card rounded-3xl p-6 shadow-xl space-y-6">
                  <h2 className="text-xl font-bold text-slate-800 font-display">Grid Adjusters</h2>

                  <div className="space-y-4">
                    <div className="flex justify-between items-center text-xs font-bold text-slate-500 font-mono">
                      <span>Grid Columns</span>
                      <span className="text-purple-600">{gridCols} Cols</span>
                    </div>
                    <input 
                      type="range" 
                      min="3" 
                      max="15" 
                      value={gridCols}
                      onChange={(e) => setGridCols(parseInt(e.target.value))}
                      className="w-full accent-purple-600 h-1.5 bg-slate-200 rounded-lg cursor-pointer" 
                    />

                    <div className="flex justify-between items-center text-xs font-bold text-slate-500 font-mono">
                      <span>Grid Rows</span>
                      <span className="text-purple-600">{gridRows} Rows</span>
                    </div>
                    <input 
                      type="range" 
                      min="3" 
                      max="15" 
                      value={gridRows}
                      onChange={(e) => setGridRows(parseInt(e.target.value))}
                      className="w-full accent-purple-600 h-1.5 bg-slate-200 rounded-lg cursor-pointer" 
                    />
                  </div>

                  <div className="pt-4 border-t border-slate-100 space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-slate-600">Dotted grid overlay</span>
                      <input 
                        type="checkbox" 
                        checked={showGridOverlay} 
                        onChange={(e) => setShowGridOverlay(e.target.checked)} 
                        className="accent-purple-600 w-4 h-4" 
                      />
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-slate-600">Magnetic snap coordinates</span>
                      <input 
                        type="checkbox" 
                        checked={magneticSnap} 
                        onChange={(e) => setMagneticSnap(e.target.checked)} 
                        className="accent-purple-600 w-4 h-4" 
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Tab 3: Symmetry Mirror Settings */}
              {activeTab === 'symmetry' && (
                <div className="glass-card rounded-3xl p-6 shadow-xl space-y-6">
                  <h2 className="text-xl font-bold text-slate-800 font-display">Symmetric Mirror Tools</h2>
                  <p className="text-xs text-slate-500 leading-normal">
                    Select dynamic reflection options to automatically duplicate brush strokes across horizontal and vertical mirror plane axes.
                  </p>

                  <div className="grid grid-cols-1 gap-2 pt-2">
                    {[
                      { id: 'none', label: 'No Reflection (Off)', desc: 'Standard freehand coordinate drawing', icon: 'close' },
                      { id: 'mirror', label: 'Mirror Reflex', desc: 'Standard vertical axis mirroring reflection', icon: 'sync_alt' },
                      { id: 'radial', label: '8-Fold Radial', desc: 'Symmetrical circular geometric projection', icon: 'sync' }
                    ].map((mode) => (
                      <button
                        key={mode.id}
                        onClick={() => setSymmetryMode(mode.id)}
                        className={`p-4 rounded-2xl border text-left transition-all ${
                          symmetryMode === mode.id 
                            ? 'bg-purple-50 border-purple-600 text-purple-700 shadow-sm' 
                            : 'bg-white border-slate-200 text-slate-600 hover:border-purple-300'
                        }`}
                      >
                        <div className="flex items-center gap-2 font-bold text-xs">
                          <span className="material-symbols-outlined text-sm">{mode.icon}</span>
                          {mode.label}
                        </div>
                        <div className="text-[10px] opacity-75 mt-1 font-medium leading-relaxed">{mode.desc}</div>
                      </button>
                    ))}
                  </div>
                </div>
              )}

            </div>
          </motion.div>
        )}

        {/* TAB 4: SKETCH LIBRARY (Full-width grid) */}
        {activeTab === 'library' && (
          <motion.div 
            key="library" 
            initial={{ opacity: 0, y: 15 }} 
            animate={{ opacity: 1, y: 0 }} 
            exit={{ opacity: 0, y: -15 }}
            className="glass-card rounded-3xl p-6 shadow-xl"
          >
            <h2 className="text-xl font-bold text-slate-800 mb-6 font-display">Local Sketch Gallery</h2>
            {savedSketches.length === 0 ? (
              <div className="text-center py-12 text-slate-500 text-sm">
                <span className="material-symbols-outlined text-5xl text-slate-300 mb-3">folder_open</span>
                <p>No sketches saved in your library yet. Practice drawing and save them!</p>
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {savedSketches.map((sketch) => (
                  <div key={sketch.id} className="border border-slate-200 rounded-2xl overflow-hidden p-2 bg-slate-50 relative group">
                    <img src={sketch.image} alt="Saved Drawing" className="w-full object-contain aspect-square rounded-xl bg-white" />
                    
                    <div className="mt-2 text-[10px] font-mono text-slate-500 text-center">
                      <span>{sketch.date} {sketch.time}</span>
                    </div>

                    {/* Hover actions */}
                    <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-all flex items-center justify-center gap-2 rounded-2xl">
                      <button 
                        onClick={() => {
                          setActiveTab('canvas');
                          setTimeout(() => loadSavedToCanvas(sketch.image), 150);
                        }}
                        className="p-2 bg-white text-purple-600 rounded-full hover:scale-110 shadow"
                        title="Edit sketch"
                      >
                        <span className="material-symbols-outlined text-sm">edit</span>
                      </button>
                      <button 
                        onClick={() => deleteSketch(sketch.id)}
                        className="p-2 bg-red-600 text-white rounded-full hover:scale-110 shadow"
                        title="Delete sketch"
                      >
                        <span className="material-symbols-outlined text-sm">delete</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default DrawingCanvas;
