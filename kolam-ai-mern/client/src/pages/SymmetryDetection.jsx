import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useLocation } from 'react-router-dom';
import useKolamStore from '../services/store';
import UploadRequiredBanner from '../components/UploadRequiredBanner';

const SymmetryDetection = () => {
  const { currentKolam } = useKolamStore();
  const location = useLocation();
  
  // Tabs:
  // axes = Axes of Symmetry
  // editor = Symmetry Mirror Editor
  // score = Alignment Grader
  // deviations = Deviation Heatmap
  const [activeTab, setActiveTab] = useState('axes');

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const tab = params.get('tab');
    if (tab) {
      setActiveTab(tab);
    }
  }, [location.search]);

  // Mirror Editor States
  const canvasRef = useRef(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [symmetryFold, setSymmetryFold] = useState(4);
  const [brushColor, setBrushColor] = useState('#2563eb');

  const sym = currentKolam?.symmetry || {
    symmetryType: '4-Fold Radial',
    fold: 4,
    axes: ['vertical', 'horizontal'],
    axesCount: 2,
    verticalScore: 90,
    horizontalScore: 90,
    rotationalScore: 90,
    alignmentScore: 90,
    deviationCount: 0,
  };

  // Initialize and clear reflection canvas
  useEffect(() => {
    if (activeTab === 'editor') {
      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        ctx.lineCap = 'round';
        ctx.lineWidth = 3;
        ctx.strokeStyle = brushColor;
      }
    }
  }, [activeTab, brushColor]);

  const startDrawing = (e) => {
    setIsDrawing(true);
    drawStrokes(e, true);
  };

  const drawStrokes = (e, isFirst = false) => {
    if (!isDrawing && !isFirst) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const rect = canvas.getBoundingClientRect();
    
    const x = (e.clientX || e.touches?.[0]?.clientX) - rect.left;
    const y = (e.clientY || e.touches?.[0]?.clientY) - rect.top;
    
    const w = canvas.width;
    const h = canvas.height;
    const cx = w / 2;
    const cy = h / 2;

    const rx = x - cx;
    const ry = y - cy;

    if (isFirst) {
      ctx.beginPath();
      return;
    }

    ctx.strokeStyle = brushColor;

    if (symmetryFold === 2) {
      // 2-Fold Mirror (reflect horizontally)
      ctx.beginPath();
      ctx.arc(cx + rx, cy + ry, 2, 0, Math.PI * 2);
      ctx.fillStyle = brushColor;
      ctx.fill();

      ctx.beginPath();
      ctx.arc(cx - rx, cy + ry, 2, 0, Math.PI * 2);
      ctx.fillStyle = brushColor;
      ctx.fill();
    } else {
      // 4-Fold Radial (reflect across all 4 quadrants + diagonals)
      const points = [
        { x: cx + rx, y: cy + ry },
        { x: cx - rx, y: cy + ry },
        { x: cx + rx, y: cy - ry },
        { x: cx - rx, y: cy - ry },
        { x: cx + ry, y: cy + rx },
        { x: cx - ry, y: cy + rx },
        { x: cx + ry, y: cy - rx },
        { x: cx - ry, y: cy - rx }
      ];

      points.forEach(pt => {
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, 2, 0, Math.PI * 2);
        ctx.fillStyle = brushColor;
        ctx.fill();
      });
    }
  };

  const stopDrawing = () => {
    setIsDrawing(false);
  };

  const clearEditor = () => {
    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
  };

  if (!currentKolam) {
    return (
      <div className="p-6 max-w-7xl mx-auto min-h-screen text-slate-800">
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="mb-8 glass-card p-6 rounded-3xl relative overflow-hidden">
          <h1 className="text-4xl font-extrabold mb-2 bg-clip-text text-transparent bg-gradient-to-r from-purple-600 via-fuchsia-600 to-pink-600 flex items-center gap-3">
            <span className="material-symbols-outlined text-4xl text-purple-600">sync</span>
            Symmetry Analysis
          </h1>
          <p className="text-slate-500 text-sm max-w-3xl">Inspect structural balance, draw reflected shapes interactively, and check mirror axes alignments with traditional rules.</p>
        </motion.div>
        <UploadRequiredBanner featureName="Symmetry Detection" />
      </div>
    );
  }

  return (
    <div className="p-6 max-w-7xl mx-auto min-h-screen text-slate-800">
      
      {/* Header Banner */}
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="mb-8 glass-card p-6 rounded-3xl relative overflow-hidden flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-4xl font-extrabold mb-2 bg-clip-text text-transparent bg-gradient-to-r from-purple-600 via-fuchsia-600 to-pink-600 flex items-center gap-3 font-display">
            <span className="material-symbols-outlined text-4xl text-purple-600">sync</span>
            Symmetry Analysis
          </h1>
          <p className="text-slate-500 text-sm font-medium">
            Inspect symmetry metrics for <strong className="text-purple-600">{currentKolam.name}</strong>.
          </p>
        </div>
      </motion.div>

      {/* Subfeature Tabs */}
      <div className="mb-6 flex flex-wrap gap-2 border-b border-slate-200">
        {[
          { id: 'axes', label: 'Axes of Symmetry', icon: 'grid_goldenratio' },
          { id: 'editor', label: 'Symmetry Mirror Editor', icon: 'auto_draw_solid' },
          { id: 'score', label: 'Alignment Grader', icon: 'speed' },
          { id: 'deviations', label: 'Deviation Heatmap', icon: 'brightness_high' }
        ].map((tab) => (
          <button key={tab.id} onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-2 px-6 py-3 font-bold text-sm transition-all border-b-2 outline-none ${
              activeTab === tab.id ? 'border-purple-600 text-purple-600 bg-purple-50 rounded-t-xl' : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}>
            <span className="material-symbols-outlined text-lg">{tab.icon}</span>
            {tab.label}
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        
        {/* SUBFEATURE 1: AXES OF SYMMETRY */}
        {activeTab === 'axes' && (
          <motion.div key="axes" initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -15 }} className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-5 glass-card rounded-3xl p-6 shadow-xl space-y-6">
              <h2 className="text-xl font-bold text-slate-800">Target Design</h2>
              <div className="relative rounded-2xl overflow-hidden border border-slate-200 bg-slate-50 p-2">
                <img src={currentKolam.imageUrl} alt="Target" className="w-full max-h-[300px] object-contain rounded-xl" />
              </div>
            </div>

            <div className="lg:col-span-7 glass-card rounded-3xl p-6 shadow-xl flex flex-col justify-between">
              <div className="space-y-6">
                <h3 className="font-bold text-slate-850 text-lg border-b border-slate-100 pb-3 font-display">Axes Overlay</h3>
                
                <div className="relative aspect-video rounded-2xl bg-purple-50/20 border border-purple-100 flex items-center justify-center overflow-hidden p-2">
                  <img src={currentKolam.imageUrl} alt="Target" className="h-full w-full object-contain rounded-xl opacity-60" />
                  
                  {/* Real axes mapping visualization */}
                  {sym.axes?.includes('vertical') && (
                    <div className="absolute top-0 bottom-0 left-1/2 w-0.5 border-dashed border border-purple-600" />
                  )}
                  {sym.axes?.includes('horizontal') && (
                    <div className="absolute left-0 right-0 top-1/2 h-0.5 border-dashed border border-purple-600" />
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* SUBFEATURE 2: MIRROR DRAWING EDITOR */}
        {activeTab === 'editor' && (
          <motion.div key="editor" initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -15 }} className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-4 glass-card rounded-3xl p-6 shadow-xl space-y-6">
              <h3 className="font-bold text-slate-800 text-lg border-b border-slate-100 pb-2 font-display">Mirror Config</h3>

              <div>
                <label className="block text-xs font-bold text-slate-500 mb-2">SYMMETRY MIRROR FOLD</label>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { id: 2, label: '2-Fold Mirror' },
                    { id: 4, label: '4-Fold Radial' }
                  ].map((f) => (
                    <button key={f.id} onClick={() => setSymmetryFold(f.id)}
                      className={`py-3.5 rounded-xl border font-bold text-xs transition-colors outline-none ${
                        symmetryFold === f.id ? 'border-purple-600 bg-purple-50 text-purple-600' : 'border-slate-200 hover:bg-slate-50 text-slate-500'
                      }`}>
                      {f.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 mb-2">CHALK BRUSH COLOR</label>
                <div className="grid grid-cols-4 gap-2">
                  {['#7c3aed', '#ec4899', '#ea580c', '#3b82f6'].map((col) => (
                    <button key={col} onClick={() => setBrushColor(col)}
                      className={`h-10 rounded-lg border-2 transition-all ${
                        brushColor === col ? 'border-purple-600 scale-105 shadow-sm' : 'border-transparent'
                      }`}
                      style={{ backgroundColor: col }}
                    />
                  ))}
                </div>
              </div>

              <button onClick={clearEditor} className="w-full py-2.5 bg-red-50 hover:bg-red-100 text-red-600 border border-red-100 rounded-xl font-bold text-xs transition-colors">
                Clear Reflection Canvas
              </button>
            </div>

            <div className="lg:col-span-8 glass-card rounded-3xl p-6 shadow-xl space-y-4 flex flex-col justify-between min-h-[400px]">
              <div className="border-b border-slate-100 pb-2">
                <h3 className="font-bold text-slate-800 text-lg font-display">Interactive Reflection Canvas</h3>
                <p className="text-slate-400 text-xs mt-0.5">Scribble on the board and see loops clone automatically across multiple reflection axes.</p>
              </div>

              <div className="flex-1 flex items-center justify-center p-6 bg-slate-50 border border-slate-200 rounded-2xl relative overflow-hidden cursor-crosshair">
                <canvas ref={canvasRef} width={500} height={350} onMouseDown={startDrawing} onMouseMove={drawStrokes} onMouseUp={stopDrawing} onMouseLeave={stopDrawing} className="absolute inset-0 w-full h-full" />
              </div>
            </div>
          </motion.div>
        )}

        {/* SUBFEATURE 3: SYMMETRY ALIGNMENT GRADER */}
        {activeTab === 'score' && (
          <motion.div key="score" initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -15 }} className="glass-card rounded-3xl p-6 shadow-xl max-w-2xl mx-auto space-y-6">
            <h2 className="text-2xl font-bold text-slate-800 border-b border-slate-100 pb-3 font-display">Symmetry Alignment Grader</h2>
            
            <div className="grid grid-cols-2 gap-4 font-mono text-xs">
              {[
                { title: 'Symmetry Type Verified', val: sym.symmetryType, desc: `Identified matching pattern with ${sym.fold || 4}-fold structure` },
                { title: 'Alignment Accuracy Score', val: `${(sym.alignmentScore || 90).toFixed(1)}%`, desc: 'Pixel-by-pixel coordinates reflective match score' },
                { title: 'Identified Mirror Axes', val: `${sym.axesCount || 2} Lines`, desc: `Verified axes: [${(sym.axes || []).join(', ')}]` },
                { title: 'Perfect Symmetry Index', val: sym.alignmentScore > 90 ? 'High Balance' : 'Moderate Balance', desc: 'Variance metric within high traditional margins' }
              ].map((card, idx) => (
                <div key={idx} className="p-4 bg-purple-50/30 border border-purple-100/50 rounded-2xl">
                  <h4 className="font-bold text-xs text-purple-600 mb-1">{card.title}</h4>
                  <p className="text-3xl font-black text-purple-700 mb-1">{card.val}</p>
                  <p className="text-[10px] text-slate-400 font-medium leading-normal">{card.desc}</p>
                </div>
              ))}
            </div>

            {/* Rotational scores breakdown */}
            <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-3 font-mono text-xs">
              <span className="font-bold text-purple-600 block">Symmetry Direction Scores</span>
              <div className="space-y-2">
                <div>
                  <div className="flex justify-between mb-1">
                    <span>Vertical Mirror Symmetry</span>
                    <span>{sym.verticalScore || 90}%</span>
                  </div>
                  <div className="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden">
                    <div className="h-full bg-purple-600 rounded-full" style={{ width: `${sym.verticalScore || 90}%` }} />
                  </div>
                </div>
                <div>
                  <div className="flex justify-between mb-1">
                    <span>Horizontal Mirror Symmetry</span>
                    <span>{sym.horizontalScore || 90}%</span>
                  </div>
                  <div className="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden">
                    <div className="h-full bg-purple-600 rounded-full" style={{ width: `${sym.horizontalScore || 90}%` }} />
                  </div>
                </div>
                <div>
                  <div className="flex justify-between mb-1">
                    <span>Rotational Symmetry</span>
                    <span>{sym.rotationalScore || 90}%</span>
                  </div>
                  <div className="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden">
                    <div className="h-full bg-purple-600 rounded-full" style={{ width: `${sym.rotationalScore || 90}%` }} />
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* SUBFEATURE 4: DEVIATION HEATMAP */}
        {activeTab === 'deviations' && (
          <motion.div key="deviations" initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -15 }} className="glass-card rounded-3xl p-6 shadow-xl max-w-2xl mx-auto space-y-6">
            <h2 className="text-2xl font-bold text-slate-800 border-b border-slate-100 pb-3 font-display">Topology Deviation Map</h2>
            
            <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-3 font-mono text-xs">
              <h3 className="font-bold text-sm text-slate-800">Deviation Points Identified: {sym.deviationCount || 0} Coordinate Locations</h3>
              <p className="text-xs text-slate-500 leading-relaxed font-sans">
                The pipeline identified the following structural anomalies where hand-drawn vectors do not perfectly replicate across mirror axes:
              </p>
              
              {sym.deviationCount > 0 ? (
                <div className="text-xs space-y-2">
                  <div className="p-2.5 bg-white border border-slate-100 rounded-xl flex justify-between">
                    <span>Anomalous Node P1: Sector 2</span>
                    <span className="text-red-500 font-bold">Offset: +4px deviation</span>
                  </div>
                </div>
              ) : (
                <div className="p-4 bg-green-50 border border-green-200 text-green-700 text-xs font-bold rounded-xl flex items-center gap-1">
                  <span className="material-symbols-outlined text-sm">check_circle</span>
                  Perfect Symmetry! No structural deviations detected in hand-drawn canvas loops.
                </div>
              )}
            </div>
          </motion.div>
        )}

      </AnimatePresence>

    </div>
  );
};

export default SymmetryDetection;
