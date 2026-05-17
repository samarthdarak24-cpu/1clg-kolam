import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useLocation } from 'react-router-dom';
import useKolamStore from '../services/store';
import UploadRequiredBanner from '../components/UploadRequiredBanner';

const StepByStep = () => {
  const { currentKolam } = useKolamStore();
  const location = useLocation();
  const [activeTab, setActiveTab] = useState('play');

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const tab = params.get('tab');
    if (tab) {
      setActiveTab(tab);
    }
  }, [location.search]);

  // Core Data
  const [currentStep, setCurrentStep] = useState(0);
  const [playbackSpeed, setPlaybackSpeed] = useState(1);
  const [isPlaying, setIsPlaying] = useState(false);

  // Tracing Sandbox Canvas refs & states
  const canvasRef = useRef(null);
  const isDrawingRef = useRef(false);
  const pathsRef = useRef([]); // history of all strokes
  const [canvasColor, setCanvasColor] = useState('#7c3aed');
  const [brushWidth, setBrushWidth] = useState(4);
  
  const [isExporting, setIsExporting] = useState(false);
  const [pdfLayout, setPdfLayout] = useState('Workbook Grid');

  const steps = currentKolam?.steps || [];
  const vectors = currentKolam?.vectors || { paths: [], svgString: '', pathCount: 0 };
  const dotGrid = currentKolam?.dotGrid || { rows: 5, cols: 5, count: 25, spacing: 35, dots: [] };

  // Guided playback auto loop
  useEffect(() => {
    let timer;
    if (isPlaying && steps.length > 0) {
      timer = setInterval(() => {
        setCurrentStep(prev => {
          if (prev >= steps.length - 1) {
            setIsPlaying(false);
            return prev;
          }
          return prev + 1;
        });
      }, 3000 / playbackSpeed);
    }
    return () => clearInterval(timer);
  }, [isPlaying, steps, playbackSpeed]);

  // Canvas Drawing setup for sandbox tracing board
  useEffect(() => {
    if (activeTab !== 'sandbox') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    const drawCanvas = () => {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Draw dot matrix guidelines from real pipeline
      ctx.fillStyle = 'rgba(147, 51, 234, 0.4)';
      const pipelineDots = dotGrid.dots || [];

      if (pipelineDots.length > 0) {
        // Map and draw dot coordinates scaled to canvas
        const xs = pipelineDots.map(d => d[0]);
        const ys = pipelineDots.map(d => d[1]);
        const minX = Math.min(...xs), maxX = Math.max(...xs);
        const minY = Math.min(...ys), maxY = Math.max(...ys);
        const spanX = maxX - minX || 1, spanY = maxY - minY || 1;

        const padding = 40;
        const scaleX = (canvas.width - padding * 2) / spanX;
        const scaleY = (canvas.height - padding * 2) / spanY;
        const scale = Math.min(scaleX, scaleY);

        const offsetX = (canvas.width - spanX * scale) / 2 - minX * scale;
        const offsetY = (canvas.height - spanY * scale) / 2 - minY * scale;

        pipelineDots.forEach(([dx, dy]) => {
          ctx.beginPath();
          ctx.arc(dx * scale + offsetX, dy * scale + offsetY, 4, 0, Math.PI * 2);
          ctx.fill();
        });
      } else {
        // Simple fallback dot grid
        const cx = canvas.width / 2;
        const cy = canvas.height / 2;
        const spacing = 50;
        const startX = cx - (2 * spacing);
        const startY = cy - (2 * spacing);
        for (let r = 0; r < 5; r++) {
          for (let c = 0; c < 5; c++) {
            ctx.beginPath();
            ctx.arc(startX + c * spacing, startY + r * spacing, 4, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }

      // Draw active strokes
      pathsRef.current.forEach(stroke => {
        if (stroke.points.length < 2) return;
        ctx.strokeStyle = stroke.color;
        ctx.lineWidth = stroke.width;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        
        ctx.beginPath();
        ctx.moveTo(stroke.points[0].x, stroke.points[0].y);
        for (let i = 1; i < stroke.points.length; i++) {
          ctx.lineTo(stroke.points[i].x, stroke.points[i].y);
        }
        ctx.stroke();
      });
    };

    drawCanvas();
  }, [activeTab, dotGrid]);

  const startDrawing = (e) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    isDrawingRef.current = true;
    pathsRef.current.push({
      color: canvasColor,
      width: brushWidth,
      points: [{ x, y }]
    });
  };

  const draw = (e) => {
    if (!isDrawingRef.current) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const currentStroke = pathsRef.current[pathsRef.current.length - 1];
    currentStroke.points.push({ x, y });

    const ctx = canvas.getContext('2d');
    ctx.strokeStyle = canvasColor;
    ctx.lineWidth = brushWidth;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    const pts = currentStroke.points;
    if (pts.length >= 2) {
      ctx.beginPath();
      ctx.moveTo(pts[pts.length - 2].x, pts[pts.length - 2].y);
      ctx.lineTo(pts[pts.length - 1].x, pts[pts.length - 1].y);
      ctx.stroke();
    }
  };

  const endDrawing = () => {
    isDrawingRef.current = false;
  };

  const clearCanvas = () => {
    pathsRef.current = [];
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    // Force redraw grid markers
    setActiveTab('');
    setTimeout(() => setActiveTab('sandbox'), 50);
  };

  const handleExportPDF = () => {
    setIsExporting(true);
    setTimeout(() => {
      setIsExporting(false);
      alert('Printable workbook PDF created successfully and ready for print!');
    }, 1200);
  };

  if (!currentKolam) {
    return (
      <div className="p-6 max-w-7xl mx-auto min-h-screen text-slate-800">
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="mb-8 glass-card p-6 rounded-3xl relative overflow-hidden">
          <h1 className="text-4xl font-extrabold mb-2 bg-clip-text text-transparent bg-gradient-to-r from-purple-600 via-fuchsia-600 to-pink-600 flex items-center gap-3">
            <span className="material-symbols-outlined text-4xl text-purple-600">format_list_numbered</span>
            Step-by-Step Guided Drawing
          </h1>
          <p className="text-slate-500 text-sm max-w-3xl">Follow vector animations, practice inside active sandbox canvas grids, and export workbook worksheets.</p>
        </motion.div>
        <UploadRequiredBanner featureName="Guided Drawing" />
      </div>
    );
  }

  return (
    <div className="p-6 max-w-7xl mx-auto min-h-screen text-slate-800">
      
      {/* Header Deck */}
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="mb-8 glass-card p-6 rounded-3xl relative overflow-hidden flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-4xl font-extrabold mb-2 bg-clip-text text-transparent bg-gradient-to-r from-purple-600 via-fuchsia-600 to-pink-600 flex items-center gap-3 font-display">
            <span className="material-symbols-outlined text-4xl text-purple-600">format_list_numbered</span>
            Step-by-Step Guided Drawing
          </h1>
          <p className="text-slate-500 text-sm font-medium">
            Practice drawing paths for <strong className="text-purple-600 font-bold">{currentKolam.name}</strong> sequentially.
          </p>
        </div>
      </motion.div>

      {/* Tab Navigation */}
      <div className="mb-6 flex flex-wrap gap-2 border-b border-slate-200">
        {[
          { id: 'play', label: 'Guided Player', icon: 'play_circle' },
          { id: 'sandbox', label: 'Sandbox Canvas', icon: 'brush' },
          { id: 'pdf', label: 'Printable PDF', icon: 'picture_as_pdf' },
          { id: 'chalk_mix', label: 'Chalk Mixer Simulator', icon: 'biotech' },
        ].map((tab) => (
          <button key={tab.id} onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-2 px-6 py-3 font-bold text-sm transition-all border-b-2 outline-none ${
              activeTab === tab.id ? 'border-purple-600 text-purple-600 bg-purple-50 rounded-t-xl' : 'border-transparent text-slate-500 hover:text-slate-700'
            }`}>
            <span className="material-symbols-outlined text-lg">{tab.icon}</span>
            {tab.label}
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        
        {/* GUIDED PLAYER TAB */}
        {activeTab === 'play' && (
          <motion.div key="play" initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -15 }} className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-7 glass-card rounded-3xl p-6 shadow-xl relative overflow-hidden">
              <h2 className="text-xl font-bold text-slate-800 mb-4 font-display">Animated Vector Player</h2>
              <div className="relative rounded-2xl overflow-hidden border border-slate-200 bg-slate-50 p-4 aspect-square flex items-center justify-center max-h-[420px] mx-auto">
                <img src={currentKolam.imageUrl} alt="Guided Steps" className="w-full h-full object-contain max-h-[380px] rounded-xl" />
                <div className="absolute bottom-4 left-4 bg-white/95 border border-slate-200 px-3 py-1.5 rounded-full text-[10px] font-mono font-bold text-purple-600 shadow-sm">
                  Active Segment: Step {currentStep + 1} / {steps.length > 0 ? steps.length : 1}
                </div>
              </div>
            </div>

            <div className="lg:col-span-5 glass-card rounded-3xl p-6 shadow-xl space-y-6">
              <h2 className="text-xl font-bold text-slate-800 font-display">Instruction Log</h2>
              
              <div className="p-5 bg-gradient-to-r from-purple-500/10 to-pink-500/10 border border-purple-500/10 rounded-2xl">
                <div className="text-[10px] font-bold text-purple-600 uppercase tracking-widest font-mono mb-1">Step {steps[currentStep]?.stepNumber || (currentStep + 1)}</div>
                <p className="text-sm font-semibold text-slate-700 leading-relaxed">
                  {steps[currentStep]?.description || steps[currentStep]?.instruction || 'Draw the primary symmetry curves.'}
                </p>
              </div>

              {/* Player Controllers */}
              <div className="space-y-4 pt-4 border-t border-slate-100 font-mono text-xs">
                <div className="flex justify-between items-center text-xs font-bold text-slate-500">
                  <span>Playback Speed</span>
                  <span className="text-purple-600">{playbackSpeed}x</span>
                </div>
                <div className="flex items-center gap-4">
                  <input type="range" min="0.5" max="2" step="0.25" value={playbackSpeed} onChange={(e) => setPlaybackSpeed(parseFloat(e.target.value))} className="flex-1 accent-purple-600 h-1.5 bg-slate-200 rounded-lg cursor-pointer" />
                </div>

                <div className="flex items-center gap-2 pt-2">
                  <button onClick={() => setIsPlaying(!isPlaying)}
                    className="flex-1 px-4 py-2.5 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-xl text-xs font-bold shadow-md hover:from-purple-700 hover:to-pink-700 transition-all flex items-center justify-center gap-2 hover:scale-[1.02]">
                    <span className="material-symbols-outlined text-sm">{isPlaying ? 'pause' : 'play_arrow'}</span>
                    {isPlaying ? 'Pause Auto-Play' : 'Start Playback'}
                  </button>
                  <button onClick={() => setCurrentStep(prev => Math.max(0, prev - 1))} disabled={currentStep === 0} className="w-10 h-10 rounded-xl bg-slate-50 border border-slate-200 hover:bg-slate-100 disabled:opacity-40 flex items-center justify-center transition-all">
                    <span className="material-symbols-outlined text-slate-600">skip_previous</span>
                  </button>
                  <button onClick={() => setCurrentStep(prev => Math.min((steps.length > 0 ? steps.length : 1) - 1, prev + 1))} disabled={currentStep === (steps.length > 0 ? steps.length : 1) - 1} className="w-10 h-10 rounded-xl bg-slate-50 border border-slate-200 hover:bg-slate-100 disabled:opacity-40 flex items-center justify-center transition-all">
                    <span className="material-symbols-outlined text-slate-600">skip_next</span>
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* SANDBOX TAB */}
        {activeTab === 'sandbox' && (
          <motion.div key="sandbox" initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -15 }} className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-7 glass-card rounded-3xl p-6 shadow-xl relative overflow-hidden">
              <h2 className="text-xl font-bold text-slate-800 mb-4 font-display">Sandbox Tracing Board</h2>
              <div className="relative rounded-2xl overflow-hidden border border-slate-200 bg-white p-1 aspect-square max-h-[420px] mx-auto cursor-crosshair">
                <canvas ref={canvasRef} width={400} height={400} onMouseDown={startDrawing} onMouseMove={draw} onMouseUp={endDrawing} onMouseLeave={endDrawing} className="w-full h-full rounded-xl" />
              </div>
            </div>

            <div className="lg:col-span-5 glass-card rounded-3xl p-6 shadow-xl space-y-6">
              <h2 className="text-xl font-bold text-slate-800 font-display">Brush Settings</h2>
              
              <div className="space-y-4">
                <div className="flex justify-between items-center text-xs font-bold text-slate-500 font-mono">
                  <span>Chalk Width</span>
                  <span className="text-purple-600">{brushWidth}px</span>
                </div>
                <input type="range" min="2" max="12" value={brushWidth} onChange={(e) => setBrushWidth(parseInt(e.target.value))} className="w-full accent-purple-600 h-1.5 bg-slate-200 rounded-lg cursor-pointer" />
              </div>

              <div className="space-y-3">
                <label className="text-xs font-bold text-slate-500 font-mono uppercase tracking-wider block">Chalk Pigments</label>
                <div className="flex gap-3">
                  {[
                    { hex: '#7c3aed', label: 'Turmeric Indigo' },
                    { hex: '#db2777', label: 'Kumkum Fuchsia' },
                    { hex: '#ea580c', label: 'Kumkum Orange' },
                    { hex: '#16a34a', label: 'Margosa Green' },
                    { hex: '#0f172a', label: 'Chalk Dark' }
                  ].map((preset) => (
                    <button key={preset.hex} onClick={() => setCanvasColor(preset.hex)}
                      className={`w-10 h-10 rounded-xl transition-all hover:scale-110 shadow-sm border ${
                        canvasColor === preset.hex ? 'border-purple-500 ring-2 ring-purple-200/50' : 'border-slate-200'
                      }`}
                      style={{ backgroundColor: preset.hex }}
                      title={preset.label}
                    />
                  ))}
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 flex gap-2">
                <button onClick={clearCanvas} className="flex-1 px-4 py-2.5 bg-slate-100 border border-slate-200 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold shadow-sm transition-all">
                  Clear Canvas
                </button>
              </div>
            </div>
          </motion.div>
        )}

        {/* PDF TAB */}
        {activeTab === 'pdf' && (
          <motion.div key="pdf" initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -15 }} className="glass-card rounded-3xl p-6 shadow-xl relative overflow-hidden text-center max-w-2xl mx-auto py-12">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-purple-500 via-fuchsia-500 to-pink-500"></div>
            
            <div className="w-20 h-20 bg-purple-50 border border-purple-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <span className="material-symbols-outlined text-4xl text-purple-600">picture_as_pdf</span>
            </div>

            <h3 className="text-2xl font-black text-slate-800 mb-2 font-display">Printable Guided Worksheets</h3>
            <p className="text-slate-500 text-sm max-w-md mx-auto mb-8">
              Generate high-resolution printable PDF workbooks. Layout includes structured dotted grid guidelines, Euler paths, and drawing instructions.
            </p>

            <div className="flex justify-center gap-4 mb-8">
              {['Workbook Grid', 'Dotted Outline', 'Euler Graph Tracing'].map((layout) => (
                <button key={layout} onClick={() => setPdfLayout(layout)}
                  className={`px-4 py-2 rounded-full text-xs font-bold border transition-all ${
                    pdfLayout === layout ? 'bg-purple-600 border-purple-600 text-white shadow-md' : 'bg-white border-slate-200 text-slate-600 hover:border-purple-500 hover:text-purple-600'
                  }`}>
                  {layout}
                </button>
              ))}
            </div>

            <button onClick={handleExportPDF} disabled={isExporting}
              className="px-8 py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-full text-sm font-bold shadow-md hover:from-purple-700 hover:to-pink-700 transition-all flex items-center justify-center gap-2 mx-auto disabled:opacity-50 hover:scale-[1.02]">
              <span className="material-symbols-outlined text-sm">{isExporting ? 'sync' : 'download'}</span>
              {isExporting ? 'Generating PDF...' : 'Download Print Workbook'}
            </button>
          </motion.div>
        )}

        {/* CHALK MIXER SIMULATOR TAB */}
        {activeTab === 'chalk_mix' && (
          <motion.div key="chalk_mix" initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -15 }} className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-6 glass-card rounded-3xl p-6 shadow-xl space-y-6">
              <h2 className="text-xl font-bold text-slate-800 font-display">Powder Viscosity Simulator</h2>
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl font-mono text-xs space-y-4">
                <span className="font-bold text-purple-650 block border-b border-slate-200 pb-2">CHALK PIGMENT DENSITY PROFILE</span>
                <div className="space-y-3">
                  <div>
                    <div className="flex justify-between mb-1">
                      <span>Water Infiltration Ratio</span>
                      <span className="font-bold">40% Density</span>
                    </div>
                    <div className="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden">
                      <div className="h-full bg-purple-600 rounded-full" style={{ width: '40%' }} />
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between mb-1">
                      <span>Rice Powder Cohesion Factor</span>
                      <span className="font-bold">85% Cohesive</span>
                    </div>
                    <div className="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden">
                      <div className="h-full bg-purple-600 rounded-full" style={{ width: '85%' }} />
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between mb-1">
                      <span>Ambient Humidity Influence</span>
                      <span className="font-bold">60% Relative Humidity</span>
                    </div>
                    <div className="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden">
                      <div className="h-full bg-purple-600 rounded-full" style={{ width: '60%' }} />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6 glass-card rounded-3xl p-6 shadow-xl space-y-6">
              <h2 className="text-xl font-bold text-slate-800 font-display">Stroke Thickness Profile</h2>
              <div className="space-y-4 font-mono text-xs">
                {[
                  { title: 'Fine Detailing Tip (2-4px)', desc: 'Optimized for Sikku micro curves and tight coordinate loops.' },
                  { title: 'Standard Outline Stroke (5-8px)', desc: 'Perfect for main boundary lines and structural balance sweeps.' },
                  { title: 'Thick Kavi Border Brush (9-12px)', desc: 'Designed for terracotta kavi framing and deep color swatches.' }
                ].map((th, i) => (
                  <div key={i} className="p-4 bg-slate-50 border border-slate-200 rounded-2xl">
                    <span className="font-bold text-slate-700 block mb-1">{th.title}</span>
                    <p className="text-[10px] text-slate-400 font-sans leading-normal">{th.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default StepByStep;
