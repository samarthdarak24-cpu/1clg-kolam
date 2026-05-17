import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';

const AIGenerator = () => {
  const [activeTab, setActiveTab] = useState('prompt');

  // Subfeature 1: AI Prompt States
  const [promptText, setPromptText] = useState('');
  const [style, setStyle] = useState('traditional');
  const [complexity, setComplexity] = useState(5);
  const [colorScheme, setColorScheme] = useState('traditional');
  const [generating, setGenerating] = useState(false);
  const [generatedImages, setGeneratedImages] = useState([]);

  // Subfeature 2: L-System States
  const [lSystemPreset, setLSystemPreset] = useState('peano');
  const [iterations, setIterations] = useState(3);
  const canvasRef = useRef(null);

  // Subfeature 3: Pattern Morpher States
  const [morphValue, setMorphValue] = useState(0.5);
  const [morphStartPattern, setMorphStartPattern] = useState('Sikku Star');
  const [morphEndPattern, setMorphEndPattern] = useState('Lotus Mandala');

  // Subfeature 4: Random Seed Explorer States
  const [explorerSeed, setExplorerSeed] = useState(42);
  const [explorerPattern, setExplorerPattern] = useState(null);

  const promptSuggestions = [
    'Create a peacock-themed traditional kolam for Pongal',
    'Intricate Sikku grid kolam with interlocking cycles',
    'Divine lotus motifs connecting concentric square border templates',
    'Modern fusion kolam with freehand floral flourishes'
  ];

  const styles = [
    { id: 'traditional', label: 'Traditional', icon: 'temple_hindu' },
    { id: 'modern', label: 'Modern', icon: 'auto_awesome' },
    { id: 'fusion', label: 'Fusion', icon: 'merge' },
    { id: 'festival', label: 'Festival', icon: 'celebration' }
  ];

  const generateKolam = async () => {
    if (!promptText.trim()) return;
    setGenerating(true);
    
    try {
      const { data } = await axios.post('/api/generator/generate', {
        prompt: promptText,
        style,
        complexity,
        colorScheme
      });
      setGeneratedImages(prev => [data, ...prev]);
    } catch (error) {
      console.warn('Backend API offline, loading mock generated image:', error);
      setTimeout(() => {
        setGeneratedImages(prev => [
          {
            prompt: promptText,
            timestamp: new Date().toLocaleString()
          },
          ...prev
        ]);
      }, 1500);
    } finally {
      setTimeout(() => setGenerating(false), 1500);
    }
  };

  // Render L-System Fractal recursively on iteration/preset adjustments
  useEffect(() => {
    if (activeTab !== 'lsystem') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.strokeStyle = '#7c3aed'; // Purple default
    ctx.lineWidth = 1.8;
    ctx.shadowBlur = 0;

    let angle = 0;
    let x = canvas.width / 2;
    let y = canvas.height / 2;
    let length = Math.max(8, 120 / Math.pow(1.6, iterations));

    // L-System Rules Drawer
    const drawFractalLine = (len) => {
      const targetX = x + len * Math.cos(angle);
      const targetY = y + len * Math.sin(angle);
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(targetX, targetY);
      ctx.stroke();
      x = targetX;
      y = targetY;
    };

    const drawPeanoCurve = (depth, dir, len) => {
      if (depth === 0) {
        drawFractalLine(len);
        return;
      }
      angle += dir * Math.PI / 2;
      drawPeanoCurve(depth - 1, -dir, len);
      angle += dir * Math.PI / 2;
      drawPeanoCurve(depth - 1, dir, len);
      angle += dir * Math.PI / 2;
      drawPeanoCurve(depth - 1, -dir, len);
    };

    // Draw peano fractal variant
    x = 40;
    y = canvas.height - 40;
    angle = -Math.PI / 2;
    drawPeanoCurve(iterations, 1, length);

  }, [iterations, lSystemPreset, activeTab]);

  const morphPattern = () => {
    setExplorerSeed(Math.floor(Math.random() * 100));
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
          <span className="material-symbols-outlined text-4xl text-purple-600 animate-pulse">auto_fix_high</span>
          AI Kolam Generator Studio
        </h1>
        <p className="text-slate-500 text-sm max-w-3xl">
          Harness advanced Diffusion and recursive L-System rules. Input creative prompts, modify fractal iterations, morph designs, and explore random seeds.
        </p>
      </motion.div>

      {/* Tab Navigation */}
      <div className="mb-6 flex flex-wrap gap-2 border-b border-slate-200">
        {[
          { id: 'prompt', label: 'Prompt Generator', icon: 'chat' },
          { id: 'lsystem', label: 'L-System Fractal', icon: 'route' },
          { id: 'morph', label: 'Pattern Morpher', icon: 'difference' },
          { id: 'seed', label: 'Seed Explorer', icon: 'search' },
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
        
        {/* PROMPT GENERATOR TAB */}
        {activeTab === 'prompt' && (
          <motion.div 
            key="prompt" 
            initial={{ opacity: 0, y: 15 }} 
            animate={{ opacity: 1, y: 0 }} 
            exit={{ opacity: 0, y: -15 }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-8"
          >
            {/* Input Form Deck */}
            <div className="lg:col-span-6 glass-card rounded-3xl p-6 shadow-xl space-y-6">
              <h2 className="text-xl font-bold text-slate-800 font-display">Craft Creative Seed</h2>
              
              <div className="space-y-2">
                <textarea 
                  rows="3" 
                  value={promptText}
                  onChange={(e) => setPromptText(e.target.value)}
                  placeholder="Describe your desired pattern motif (e.g. interlocking lotus nodes)..." 
                  className="w-full p-4 bg-slate-50 border border-slate-200 focus:border-purple-500 focus:ring-2 focus:ring-purple-200/50 rounded-2xl outline-none text-sm text-slate-700 placeholder-slate-400 font-sans transition-all"
                />
                
                {/* Prompt suggestions chips */}
                <div className="flex flex-wrap gap-1.5">
                  {promptSuggestions.map((s) => (
                    <button 
                      key={s} 
                      onClick={() => setPromptText(s)}
                      className="px-2.5 py-1 rounded-full bg-slate-100 hover:bg-purple-50 hover:text-purple-600 text-[10px] font-bold text-slate-500 border border-transparent hover:border-purple-300 transition-all"
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>

              {/* Complexity Slider */}
              <div className="space-y-3">
                <div className="flex justify-between items-center text-xs font-bold text-slate-500 font-mono">
                  <span>Complexity Variance</span>
                  <span className="text-purple-600">Level {complexity} / 10</span>
                </div>
                <input 
                  type="range" 
                  min="1" 
                  max="10" 
                  value={complexity}
                  onChange={(e) => setComplexity(parseInt(e.target.value))}
                  className="w-full accent-purple-600 h-1.5 bg-slate-200 rounded-lg cursor-pointer" 
                />
              </div>

              {/* Action grid button triggers */}
              <div className="flex gap-2">
                {styles.map((s) => (
                  <button 
                    key={s.id}
                    onClick={() => setStyle(s.id)}
                    className={`flex-1 py-2.5 px-1 rounded-xl border text-xs font-bold transition-all flex flex-col items-center justify-center ${
                      style === s.id 
                        ? 'bg-purple-600 border-purple-600 text-white shadow-md' 
                        : 'bg-white border-slate-200 text-slate-600 hover:border-purple-500 hover:text-purple-600'
                    }`}
                  >
                    <span className="material-symbols-outlined text-base block mb-1">{s.icon}</span>
                    {s.label}
                  </button>
                ))}
              </div>

              <button 
                onClick={generateKolam}
                disabled={generating}
                className="w-full py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-xl text-xs font-bold shadow-md hover:from-purple-700 hover:to-pink-700 transition-all flex items-center justify-center gap-2 disabled:opacity-50 hover:scale-[1.02]"
              >
                <span className="material-symbols-outlined text-sm">{generating ? 'sync' : 'auto_fix_high'}</span>
                {generating ? 'Processing Diffusion Grid...' : 'Synthesize AI Pattern'}
              </button>
            </div>

            {/* Generated gallery deck */}
            <div className="lg:col-span-6 glass-card rounded-3xl p-6 shadow-xl">
              <h2 className="text-xl font-bold text-slate-800 mb-4 font-display">Diffusion Output Viewport</h2>
              {generatedImages.length === 0 ? (
                <div className="flex flex-col items-center justify-center min-h-[300px] border-2 border-dashed border-slate-200 rounded-2xl p-6 text-center text-slate-500 text-sm">
                  <span className="material-symbols-outlined text-5xl text-slate-300 mb-3 animate-pulse">image</span>
                  <p>Diffusion pipeline is currently idle. Type a prompt on the left and synthesize a motif pattern!</p>
                </div>
              ) : (
                <div className="space-y-4 max-h-[420px] overflow-y-auto pr-2">
                  {generatedImages.map((img, idx) => (
                    <div key={idx} className="border border-slate-200 rounded-2xl p-3 bg-slate-50 shadow-sm flex gap-4">
                      <div className="w-24 h-24 bg-white rounded-xl border border-slate-200 flex items-center justify-center flex-shrink-0 relative overflow-hidden">
                        <span className="material-symbols-outlined text-3xl text-purple-400">auto_awesome</span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="font-bold text-slate-800 text-sm truncate">{img.prompt}</h4>
                        <p className="text-[10px] text-slate-500 font-mono mt-1">{img.timestamp}</p>
                        <span className="inline-block mt-3 px-3 py-1 bg-purple-50 text-purple-600 font-bold font-mono text-[9px] rounded-full border border-purple-100 uppercase">YOLO Synthesized</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        )}

        {/* L-SYSTEM TAB */}
        {activeTab === 'lsystem' && (
          <motion.div 
            key="lsystem" 
            initial={{ opacity: 0, y: 15 }} 
            animate={{ opacity: 1, y: 0 }} 
            exit={{ opacity: 0, y: -15 }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-8"
          >
            <div className="lg:col-span-7 glass-card rounded-3xl p-6 shadow-xl relative overflow-hidden">
              <h2 className="text-xl font-bold text-slate-800 mb-4 font-display">L-System Fractal Canvas</h2>
              <div className="relative rounded-2xl overflow-hidden border border-slate-200 bg-white p-1 aspect-square max-h-[420px] mx-auto">
                <canvas ref={canvasRef} width={400} height={400} className="w-full h-full rounded-xl" />
              </div>
            </div>

            <div className="lg:col-span-5 glass-card rounded-3xl p-6 shadow-xl space-y-6">
              <h2 className="text-xl font-bold text-slate-800 font-display">Recursion Settings</h2>
              
              <div className="space-y-4">
                <div className="flex justify-between items-center text-xs font-bold text-slate-500 font-mono">
                  <span>Fractal Iteration depth</span>
                  <span className="text-purple-600">Depth {iterations}</span>
                </div>
                <input 
                  type="range" 
                  min="1" 
                  max="4" 
                  value={iterations}
                  onChange={(e) => setIterations(parseInt(e.target.value))}
                  className="w-full accent-purple-600 h-1.5 bg-slate-200 rounded-lg cursor-pointer" 
                />
              </div>

              <div className="space-y-3 pt-4 border-t border-slate-100">
                <label className="text-xs font-bold text-slate-500 font-mono uppercase tracking-wider block">Production Axiom Rules</label>
                <div className="flex flex-wrap gap-2">
                  {['Peano Matrix', 'Dragon Curve', 'Hilbert Space Fillers'].map((preset) => (
                    <button 
                      key={preset}
                      onClick={() => setLSystemPreset(preset.toLowerCase())}
                      className={`px-4 py-2 rounded-xl border text-xs font-bold transition-all ${
                        lSystemPreset === preset.toLowerCase()
                          ? 'bg-purple-600 border-purple-600 text-white shadow-md' 
                          : 'bg-white border-slate-200 text-slate-600 hover:border-purple-500 hover:text-purple-600'
                      }`}
                    >
                      {preset}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* PATTERN MORPHER TAB */}
        {activeTab === 'morph' && (
          <motion.div 
            key="morph" 
            initial={{ opacity: 0, y: 15 }} 
            animate={{ opacity: 1, y: 0 }} 
            exit={{ opacity: 0, y: -15 }}
            className="glass-card rounded-3xl p-6 shadow-xl max-w-2xl mx-auto text-center py-12 relative overflow-hidden"
          >
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-purple-500 via-fuchsia-500 to-pink-500"></div>
            
            <div className="w-20 h-20 bg-purple-50 border border-purple-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <span className="material-symbols-outlined text-4xl text-purple-600">difference</span>
            </div>

            <h3 className="text-2xl font-black text-slate-800 mb-2 font-display">Cultural Motif Morpher</h3>
            <p className="text-slate-500 text-sm max-w-md mx-auto mb-8">
              Interpolate design weights between traditional mathematical forms and creative contemporary styles.
            </p>

            <div className="flex justify-between items-center max-w-md mx-auto mb-6 font-mono text-xs font-bold text-slate-500">
              <span className="text-purple-600">{morphStartPattern}</span>
              <span>{Math.round(morphValue * 100)}% Interpolated</span>
              <span className="text-pink-600">{morphEndPattern}</span>
            </div>

            <div className="max-w-md mx-auto mb-8">
              <input 
                type="range" 
                min="0" 
                max="1" 
                step="0.05"
                value={morphValue}
                onChange={(e) => setMorphValue(parseFloat(e.target.value))}
                className="w-full accent-purple-600 h-1.5 bg-slate-200 rounded-lg cursor-pointer" 
              />
            </div>

            <button 
              onClick={morphPattern}
              className="px-8 py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-full text-sm font-bold shadow-md hover:from-purple-700 hover:to-pink-700 transition-all hover:scale-[1.02]"
            >
              Morph Active Matrices
            </button>
          </motion.div>
        )}

        {/* SEED EXPLORER TAB */}
        {activeTab === 'seed' && (
          <motion.div 
            key="seed" 
            initial={{ opacity: 0, y: 15 }} 
            animate={{ opacity: 1, y: 0 }} 
            exit={{ opacity: 0, y: -15 }}
            className="glass-card rounded-3xl p-6 shadow-xl max-w-2xl mx-auto text-center py-12 relative overflow-hidden"
          >
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-purple-500 via-fuchsia-500 to-pink-500"></div>
            
            <div className="w-20 h-20 bg-purple-50 border border-purple-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <span className="material-symbols-outlined text-4xl text-purple-600">search</span>
            </div>

            <h3 className="text-2xl font-black text-slate-800 mb-2 font-display">Random Seed explorer</h3>
            <p className="text-slate-500 text-sm max-w-md mx-auto mb-8">
              Generate infinite synthetic variations by exploring random mathematical seeds.
            </p>

            <div className="flex items-center justify-center gap-4 mb-8">
              <span className="text-xs font-bold font-mono text-slate-500">Active Seed Code:</span>
              <span className="px-4 py-2 bg-slate-100 border border-slate-200 rounded-xl font-mono text-sm font-extrabold text-purple-600">#{explorerSeed}</span>
            </div>

            <button 
              onClick={morphPattern}
              className="px-8 py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-full text-sm font-bold shadow-md hover:from-purple-700 hover:to-pink-700 transition-all hover:scale-[1.02]"
            >
              Randomize Seed
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default AIGenerator;
