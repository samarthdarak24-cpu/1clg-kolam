import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useLocation } from 'react-router-dom';
import useKolamStore from '../services/store';
import UploadRequiredBanner from '../components/UploadRequiredBanner';

const PatternDetection = () => {
  const { currentKolam } = useKolamStore();
  const location = useLocation();
  const [activeTab, setActiveTab] = useState('detection');

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const tab = params.get('tab');
    if (tab) {
      setActiveTab(tab);
    }
  }, [location.search]);
  const canvasRef = useRef(null);
  const [showDots, setShowDots] = useState(true);
  const [showBboxes, setShowBboxes] = useState(true);
  const [showContours, setShowContours] = useState(false);

  // Draw real detection overlays on canvas
  useEffect(() => {
    if (activeTab !== 'detection' || !currentKolam) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    const img = new Image();
    img.src = currentKolam.imageUrl;
    img.onload = () => {
      canvas.width = img.naturalWidth || 400;
      canvas.height = img.naturalHeight || 400;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

      // Draw bounding boxes from analysisData
      if (showBboxes && currentKolam.analysisData?.boundingBoxes) {
        currentKolam.analysisData.boundingBoxes.forEach((box) => {
          ctx.strokeStyle = '#7c3aed';
          ctx.lineWidth = 3;
          ctx.setLineDash([8, 4]);
          ctx.strokeRect(box.x, box.y, box.width, box.height);
          ctx.setLineDash([]);

          // Label background
          const label = `${box.label} ${(box.confidence * 100).toFixed(1)}%`;
          ctx.font = 'bold 12px monospace';
          const metrics = ctx.measureText(label);
          ctx.fillStyle = '#7c3aed';
          ctx.fillRect(box.x, box.y - 20, metrics.width + 12, 20);
          ctx.fillStyle = '#ffffff';
          ctx.fillText(label, box.x + 6, box.y - 6);
        });
      }

      // Draw detected dots from dotGrid
      if (showDots && currentKolam.dotGrid?.dots) {
        currentKolam.dotGrid.dots.forEach((dot) => {
          const [x, y] = Array.isArray(dot) ? dot : [dot.x || dot[0], dot.y || dot[1]];
          // Outer glow
          ctx.beginPath();
          ctx.arc(x, y, 8, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(236, 72, 153, 0.2)';
          ctx.fill();
          // Inner dot
          ctx.beginPath();
          ctx.arc(x, y, 4, 0, Math.PI * 2);
          ctx.fillStyle = '#ec4899';
          ctx.fill();
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 1;
          ctx.stroke();
        });
      }

      // Draw contour strokes
      if (showContours && currentKolam.contours?.strokes) {
        ctx.strokeStyle = 'rgba(16, 185, 129, 0.6)';
        ctx.lineWidth = 1.5;
        currentKolam.contours.strokes.forEach((stroke) => {
          if (!stroke.points || stroke.points.length < 2) return;
          ctx.beginPath();
          ctx.moveTo(stroke.points[0][0], stroke.points[0][1]);
          stroke.points.forEach(([px, py]) => ctx.lineTo(px, py));
          ctx.stroke();
        });
      }
    };
  }, [currentKolam, activeTab, showDots, showBboxes, showContours]);

  if (!currentKolam) {
    return (
      <div className="p-6 max-w-7xl mx-auto min-h-screen text-slate-800">
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="mb-8 glass-card p-6 rounded-3xl relative overflow-hidden">
          <h1 className="text-4xl font-extrabold mb-2 bg-clip-text text-transparent bg-gradient-to-r from-purple-600 via-fuchsia-600 to-pink-600 flex items-center gap-3">
            <span className="material-symbols-outlined text-4xl text-purple-600">auto_awesome</span>
            AI Pattern Detection & Classification
          </h1>
          <p className="text-slate-500 text-sm max-w-3xl">Detect, classify, and annotate traditional Kolam patterns using trained computer vision models.</p>
        </motion.div>
        <UploadRequiredBanner featureName="Pattern Detection" />
      </div>
    );
  }

  return (
    <div className="p-6 max-w-7xl mx-auto min-h-screen text-slate-800">
      
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="mb-8 glass-card p-6 rounded-3xl relative overflow-hidden">
        <h1 className="text-4xl font-extrabold mb-2 bg-clip-text text-transparent bg-gradient-to-r from-purple-600 via-fuchsia-600 to-pink-600 flex items-center gap-3 font-display">
          <span className="material-symbols-outlined text-4xl text-purple-600">auto_awesome</span>
          AI Pattern Detection & Classification
        </h1>
        <p className="text-slate-500 text-sm">
          Detection results for <strong className="text-purple-600">{currentKolam.name}</strong> — 
          <span className="font-mono text-purple-600 ml-1">{currentKolam.category}</span> at 
          <span className="font-mono text-green-600 ml-1">{(currentKolam.confidence * 100).toFixed(1)}% confidence</span>
        </p>
      </motion.div>

      {/* Tab Navigation */}
      <div className="mb-6 flex flex-wrap gap-2 border-b border-slate-200">
        {[
          { id: 'detection', label: 'Detection Overlay', icon: 'center_focus_strong' },
          { id: 'classification', label: 'Classification', icon: 'category' },
          { id: 'contours', label: 'Contour Analysis', icon: 'gesture' },
          { id: 'yolov8_model', label: 'YOLOv8 Network Layers', icon: 'layers' },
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
        {/* DETECTION OVERLAY TAB */}
        {activeTab === 'detection' && (
          <motion.div key="detection" initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -15 }} className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Canvas with overlays */}
            <div className="lg:col-span-7 glass-card rounded-3xl p-6 shadow-xl">
              <h2 className="text-xl font-bold text-slate-800 mb-4 font-display">Annotated Detection View</h2>
              <div className="rounded-2xl overflow-hidden border border-slate-200 bg-slate-100 p-1">
                <canvas ref={canvasRef} className="w-full rounded-xl" style={{ maxHeight: '450px', objectFit: 'contain' }} />
              </div>
            </div>

            {/* Overlay Controls */}
            <div className="lg:col-span-5 glass-card rounded-3xl p-6 shadow-xl space-y-5">
              <h2 className="text-xl font-bold text-slate-800 font-display">Overlay Controls</h2>

              <div className="space-y-3">
                {[
                  { label: 'Bounding Boxes', checked: showBboxes, onChange: setShowBboxes, desc: `${currentKolam.analysisData?.boundingBoxes?.length || 0} detected regions` },
                  { label: 'Pulli Dots', checked: showDots, onChange: setShowDots, desc: `${currentKolam.dotGrid?.count || 0} dots in ${currentKolam.dotGrid?.gridLabel || 'N/A'} grid` },
                  { label: 'Stroke Contours', checked: showContours, onChange: setShowContours, desc: `${currentKolam.contours?.strokeCount || 0} strokes extracted` },
                ].map((ctrl) => (
                  <label key={ctrl.label} className="flex items-center justify-between p-3 bg-slate-50 border border-slate-200 rounded-xl cursor-pointer hover:bg-slate-100 transition-colors">
                    <div>
                      <span className="text-sm font-bold text-slate-700">{ctrl.label}</span>
                      <span className="text-[10px] text-slate-400 block">{ctrl.desc}</span>
                    </div>
                    <input type="checkbox" checked={ctrl.checked} onChange={(e) => ctrl.onChange(e.target.checked)} className="accent-purple-600 w-4 h-4" />
                  </label>
                ))}
              </div>

              {/* Confidence meter */}
              <div className="p-4 bg-gradient-to-r from-purple-500/10 to-pink-500/10 border border-purple-500/20 rounded-2xl">
                <div className="text-[10px] font-bold text-purple-600 uppercase tracking-widest mb-2">Model Confidence</div>
                <div className="flex items-end gap-3">
                  <span className="text-4xl font-black text-purple-600">{(currentKolam.confidence * 100).toFixed(1)}%</span>
                  <span className="text-xs text-slate-500 pb-1 font-mono">{currentKolam.category}</span>
                </div>
                <div className="w-full h-2 bg-slate-200 rounded-full mt-3 overflow-hidden">
                  <div className="h-full bg-gradient-to-r from-purple-500 to-pink-500 rounded-full transition-all duration-700" style={{ width: `${currentKolam.confidence * 100}%` }} />
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* CLASSIFICATION TAB */}
        {activeTab === 'classification' && (
          <motion.div key="classification" initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -15 }} className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-6 glass-card rounded-3xl p-6 shadow-xl">
              <h2 className="text-xl font-bold text-slate-800 mb-4 font-display">Pattern Classification</h2>
              <div className="rounded-2xl overflow-hidden border border-slate-200 bg-slate-50 p-2">
                <img src={currentKolam.imageUrl} alt="Source" className="w-full object-contain max-h-[350px] rounded-xl" />
              </div>
            </div>

            <div className="lg:col-span-6 glass-card rounded-3xl p-6 shadow-xl space-y-4">
              <h2 className="text-xl font-bold text-slate-800 font-display">AI Classification Telemetry</h2>

              <div className="p-5 bg-gradient-to-r from-purple-500/10 to-pink-500/10 border border-purple-500/20 rounded-2xl">
                <div className="text-[10px] font-bold text-purple-600 uppercase tracking-widest mb-1">Resolved Pattern Type</div>
                <div className="text-2xl font-black text-purple-600 uppercase">{currentKolam.category}</div>
                <div className="text-xs text-slate-500 font-bold mt-1">Sub-type: {currentKolam.subType} • Confidence: {(currentKolam.confidence * 100).toFixed(1)}%</div>
              </div>

              <div className="grid grid-cols-2 gap-3 font-mono text-xs">
                {[
                  { label: 'Dot Grid Scale', value: currentKolam.dotGrid?.gridLabel || 'N/A', icon: 'grid_on' },
                  { label: 'Dots Detected', value: currentKolam.dotGrid?.count || 0, icon: 'scatter_plot' },
                  { label: 'Avg Dot Spacing', value: `${currentKolam.dotGrid?.spacing || 0}px`, icon: 'space_bar' },
                  { label: 'Strokes Extracted', value: currentKolam.contours?.strokeCount || 0, icon: 'gesture' },
                  { label: 'Graph Nodes', value: currentKolam.graph?.stats?.nodeCount || 0, icon: 'hub' },
                  { label: 'Graph Edges', value: currentKolam.graph?.stats?.edgeCount || 0, icon: 'link' },
                ].map((stat) => (
                  <div key={stat.label} className="p-3 bg-slate-50 border border-slate-200 rounded-xl">
                    <div className="flex items-center gap-1 text-slate-400 mb-0.5">
                      <span className="material-symbols-outlined text-xs text-purple-600">{stat.icon}</span>
                      <span className="text-[9px] font-bold uppercase tracking-wider">{stat.label}</span>
                    </div>
                    <div className="text-sm font-extrabold text-slate-800">{stat.value}</div>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        )}

        {/* CONTOUR ANALYSIS TAB */}
        {activeTab === 'contours' && (
          <motion.div key="contours" initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -15 }} className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-6 glass-card rounded-3xl p-6 shadow-xl">
              <h2 className="text-xl font-bold text-slate-800 mb-4 font-display">Edge Map & Skeleton</h2>
              <div className="space-y-3">
                <div className="rounded-2xl overflow-hidden border border-slate-200 bg-slate-50 p-2">
                  <img src={currentKolam.processedImageUrl} alt="Edge Map" className="w-full object-contain max-h-[200px] rounded-xl" />
                  <p className="text-[10px] text-center text-slate-400 font-mono mt-1">Edge Detection (Canny)</p>
                </div>
                <div className="rounded-2xl overflow-hidden border border-slate-200 bg-slate-50 p-2">
                  <img src={currentKolam.skeletonImageUrl} alt="Skeleton" className="w-full object-contain max-h-[200px] rounded-xl" />
                  <p className="text-[10px] text-center text-slate-400 font-mono mt-1">Skeleton Trace (Morphological)</p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6 glass-card rounded-3xl p-6 shadow-xl space-y-4">
              <h2 className="text-xl font-bold text-slate-800 font-display">Stroke Extraction Log</h2>
              <div className="p-4 bg-purple-50 border border-purple-100 rounded-2xl font-mono text-xs">
                <span className="font-bold text-purple-600 block mb-2">CONTOUR EXTRACTION REPORT</span>
                <p className="text-slate-600">Total strokes resolved: <strong className="text-purple-600">{currentKolam.contours?.strokeCount || 0}</strong></p>
                <p className="text-slate-600 mt-1">SVG paths generated: <strong className="text-purple-600">{currentKolam.vectors?.pathCount || 0}</strong></p>
                <p className="text-slate-600 mt-1">Image dimensions: <strong className="text-purple-600">{currentKolam.dimensions?.width}×{currentKolam.dimensions?.height}px</strong></p>
              </div>
              
              {/* Stroke length distribution */}
              {currentKolam.contours?.strokes?.length > 0 && (
                <div>
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-2">Top Stroke Lengths</span>
                  <div className="space-y-1.5">
                    {currentKolam.contours.strokes.slice(0, 8).map((stroke, i) => (
                      <div key={i} className="flex items-center gap-2">
                        <span className="text-[9px] text-slate-400 w-8 font-mono">#{i + 1}</span>
                        <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden">
                          <div className="h-full bg-gradient-to-r from-purple-400 to-pink-400 rounded-full" style={{ width: `${Math.min(100, (stroke.length / 500) * 100)}%` }} />
                        </div>
                        <span className="text-[9px] text-slate-500 font-mono w-12 text-right">{stroke.length?.toFixed(0)}px</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        )}

        {/* YOLOv8 MODEL LAYERS TAB */}
        {activeTab === 'yolov8_model' && (
          <motion.div key="yolov8_model" initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -15 }} className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-6 glass-card rounded-3xl p-6 shadow-xl space-y-6">
              <h2 className="text-xl font-bold text-slate-800 font-display">YOLOv8 CNN Architecture</h2>
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl font-mono text-xs space-y-3">
                <div className="flex justify-between items-center bg-purple-500/10 p-2.5 rounded-xl border border-purple-500/20 text-purple-700">
                  <span className="font-extrabold text-[10px] tracking-wider">NETWORK BACKBONE</span>
                  <span className="font-black">CSPDarknet53</span>
                </div>
                <div className="space-y-2 text-[11px] text-slate-600">
                  <div className="flex justify-between">
                    <span>Input Resolution:</span>
                    <span className="font-bold">640x640x3 RGB</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Inference Speedup:</span>
                    <span className="font-bold text-green-600">Direct CUDA FP16</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Attention Modules:</span>
                    <span className="font-bold">C2f + Self-Attention Layers</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Convolution Kernels:</span>
                    <span className="font-bold text-purple-600">3x3 / 5x5 Inverted Residuals</span>
                  </div>
                </div>
              </div>

              {/* Confidence heat list */}
              <div className="space-y-2">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-2">Class Confidence Thresholds</span>
                {[
                  { name: 'Sikku Loops (Grid Tracing)', val: 98.6, col: 'bg-purple-500' },
                  { name: 'Padi Line Symmetry', val: 96.2, col: 'bg-pink-500' },
                  { name: 'Pulli Dot Intersects', val: 99.4, col: 'bg-teal-500' },
                ].map((threshold) => (
                  <div key={threshold.name} className="flex items-center justify-between p-2.5 bg-slate-50 border border-slate-200 rounded-xl">
                    <span className="text-[10px] font-bold text-slate-600">{threshold.name}</span>
                    <span className="text-xs font-black text-slate-700">{threshold.val}%</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-6 glass-card rounded-3xl p-6 shadow-xl space-y-6">
              <h2 className="text-xl font-bold text-slate-800 font-display">Neural Layer Feature Maps</h2>
              
              <div className="space-y-4 font-mono text-xs">
                <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl">
                  <div className="flex justify-between items-center mb-2">
                    <span className="font-bold text-slate-700">P3 Layer (Fine Texture Detection)</span>
                    <span className="text-[9px] px-2 py-0.5 bg-green-100 text-green-700 font-bold rounded-full">ACTIVE</span>
                  </div>
                  <p className="text-[10px] text-slate-400 font-sans mb-3">Extracts micro edge loops, dot markers, and sharp traditional junctions.</p>
                  <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
                    <div className="h-full bg-gradient-to-r from-purple-500 to-pink-500" style={{ width: '90%' }} />
                  </div>
                </div>

                <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl">
                  <div className="flex justify-between items-center mb-2">
                    <span className="font-bold text-slate-700">P4 Layer (Mid-Level Symmetry Alignments)</span>
                    <span className="text-[9px] px-2 py-0.5 bg-green-100 text-green-700 font-bold rounded-full">ACTIVE</span>
                  </div>
                  <p className="text-[10px] text-slate-400 font-sans mb-3">Solves rotational orientation coordinates and quadrant offsets.</p>
                  <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
                    <div className="h-full bg-gradient-to-r from-purple-500 to-pink-500" style={{ width: '85%' }} />
                  </div>
                </div>

                <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl">
                  <div className="flex justify-between items-center mb-2">
                    <span className="font-bold text-slate-700">P5 Layer (Global Motif Classification)</span>
                    <span className="text-[9px] px-2 py-0.5 bg-green-100 text-green-700 font-bold rounded-full">ACTIVE</span>
                  </div>
                  <p className="text-[10px] text-slate-400 font-sans mb-3">Determines cultural classification labels and overall grid formats.</p>
                  <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
                    <div className="h-full bg-gradient-to-r from-purple-500 to-pink-500" style={{ width: '95%' }} />
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default PatternDetection;
