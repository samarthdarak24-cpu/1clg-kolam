import React, { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import useKolamStore from '../services/store';

const UploadPreprocess = () => {
  const navigate = useNavigate();
  const { currentKolam, isAnalyzing, error, processingStage, processingProgress, pipelineSteps, uploadAndAnalyze, clearStore } = useKolamStore();
  const [selectedFile, setSelectedFile] = useState(null);
  const [activeView, setActiveView] = useState('original'); // original, processed, binary, skeleton

  const onDrop = useCallback(async (acceptedFiles) => {
    const file = acceptedFiles[0];
    if (file) {
      setSelectedFile(file);
      setActiveView('original');
      await uploadAndAnalyze(file);
    }
  }, [uploadAndAnalyze]);

  const { getRootProps, getInputProps, isDragActive, isDragReject } = useDropzone({
    onDrop,
    accept: { 'image/*': ['.png', '.jpg', '.jpeg', '.webp'] },
    multiple: false,
    disabled: isAnalyzing
  });

  const handleReset = () => {
    setSelectedFile(null);
    setActiveView('original');
    clearStore();
  };

  // Get image URLs from the Universal Object
  const imageViews = currentKolam ? [
    { id: 'original', label: 'Original', url: currentKolam.imageUrl, icon: 'image' },
    { id: 'processed', label: 'Edge Map', url: currentKolam.processedImageUrl, icon: 'filter_hdr' },
    { id: 'binary', label: 'Binary Threshold', url: currentKolam.binaryImageUrl, icon: 'contrast' },
    { id: 'skeleton', label: 'Skeleton Trace', url: currentKolam.skeletonImageUrl, icon: 'gesture' },
  ] : [];

  const activeImageUrl = imageViews.find(v => v.id === activeView)?.url || currentKolam?.imageUrl;

  return (
    <div className="p-6 max-w-7xl mx-auto min-h-screen text-slate-800">
      
      {/* Header Banner */}
      <motion.div 
        initial={{ opacity: 0, y: -20 }} 
        animate={{ opacity: 1, y: 0 }}
        className="mb-8 glass-card p-6 rounded-3xl relative overflow-hidden"
      >
        <div className="absolute top-0 right-0 w-96 h-96 bg-purple-500/5 rounded-full blur-3xl"></div>
        <h1 className="text-4xl font-extrabold mb-2 bg-clip-text text-transparent bg-gradient-to-r from-purple-600 via-fuchsia-600 to-pink-600 flex items-center gap-3">
          <span className="material-symbols-outlined text-4xl text-purple-600">cloud_upload</span>
          Global Upload & AI Analysis Lab
        </h1>
        <p className="text-slate-500 font-medium text-sm max-w-3xl">
          Feed a single hand-drawn rangoli image into the Kolam Universal Pipeline. 
          Our neural models will extract vector lines, segment nodes, solve graph topologies, and map multi-axis symmetries dynamically.
        </p>
      </motion.div>

      {/* Primary Workspace Interface */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Column: Interactive Dropzone / Image Viewer */}
        <div className="lg:col-span-7 space-y-6">
          <div className="glass-card rounded-3xl p-6 relative overflow-hidden shadow-xl">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-purple-500 via-fuchsia-500 to-pink-500"></div>
            
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2 font-display">
                <span className="material-symbols-outlined text-purple-600">image</span>
                Source Pattern Input
              </h2>
              {currentKolam && (
                <button onClick={handleReset} className="px-3 py-1.5 text-xs font-bold text-red-500 hover:bg-red-50 rounded-lg transition-all border border-red-200">
                  <span className="material-symbols-outlined text-sm mr-1">restart_alt</span>
                  Reset & Upload New
                </button>
              )}
            </div>

            {!selectedFile ? (
              <div
                {...getRootProps()}
                className={`border-2 border-dashed rounded-2xl p-12 text-center cursor-pointer transition-all duration-300 ${
                  isDragActive 
                    ? 'border-purple-400 bg-purple-500/10 scale-[1.02] shadow-[0_0_20px_rgba(147,51,234,0.15)]' 
                    : isDragReject 
                    ? 'border-red-500 bg-red-50' 
                    : 'border-slate-300 hover:border-purple-500/50 hover:bg-slate-50/50'
                }`}
              >
                <input {...getInputProps()} />
                <div className="w-20 h-20 mx-auto mb-4 bg-slate-100 border border-slate-200 rounded-full flex items-center justify-center">
                  <span className="material-symbols-outlined text-4xl text-purple-600">
                    {isDragActive ? 'file_download' : 'add_photo_alternate'}
                  </span>
                </div>
                <p className="text-lg font-bold text-slate-700 mb-1">
                  {isDragActive ? 'Release image to scan...' : 'Drag & Drop Chalk Drawing'}
                </p>
                <p className="text-sm text-slate-400 font-medium font-mono">or click to browse local files</p>
                <p className="text-[10px] text-slate-400 mt-4 font-mono">PNG, JPG, WEBP (CENTRAL PIPELINE MAX 20MB)</p>
              </div>
            ) : (
              <div className="space-y-4">
                {/* Image Viewport */}
                <div className="relative rounded-2xl overflow-hidden border border-slate-200 bg-slate-50 p-2">
                  <img 
                    src={activeImageUrl || URL.createObjectURL(selectedFile)} 
                    alt="Pattern view" 
                    className={`w-full object-contain max-h-[420px] transition-all duration-500 rounded-xl ${
                      isAnalyzing ? 'brightness-75 grayscale' : ''
                    }`} 
                  />
                  
                  {/* Processing Overlay */}
                  {isAnalyzing && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/40 rounded-xl backdrop-blur-sm">
                      <div className="w-12 h-12 border-4 border-purple-400/30 border-t-purple-500 rounded-full animate-spin mb-4"></div>
                      <p className="text-white text-sm font-bold">{processingStage}</p>
                      <div className="w-48 h-1.5 bg-white/20 rounded-full mt-3 overflow-hidden">
                        <div 
                          className="h-full bg-gradient-to-r from-purple-500 to-pink-500 rounded-full transition-all duration-500" 
                          style={{ width: `${processingProgress}%` }}
                        />
                      </div>
                      <p className="text-white/70 text-[10px] font-mono mt-1">{processingProgress}%</p>
                    </div>
                  )}
                </div>

                {/* Image View Tabs (visible after analysis) */}
                {currentKolam && (
                  <div className="flex gap-2 flex-wrap">
                    {imageViews.map((view) => (
                      <button
                        key={view.id}
                        onClick={() => setActiveView(view.id)}
                        className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                          activeView === view.id
                            ? 'bg-purple-600 text-white shadow-md'
                            : 'bg-slate-100 text-slate-600 border border-slate-200 hover:bg-slate-200'
                        }`}
                      >
                        <span className="material-symbols-outlined text-sm">{view.icon}</span>
                        {view.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Analysis Results */}
        <div className="lg:col-span-5 space-y-6">
          
          {/* Pipeline Status */}
          {(isAnalyzing || currentKolam) && (
            <div className="glass-card rounded-3xl p-6 shadow-xl">
              <h3 className="text-lg font-bold text-slate-800 mb-4 font-display flex items-center gap-2">
                <span className="material-symbols-outlined text-purple-600">psychology</span>
                AI Pipeline Status
              </h3>
              
              {currentKolam ? (
                <div className="space-y-3 font-mono text-xs">
                  {/* Processing time */}
                  <div className="p-3 bg-green-50 border border-green-200 rounded-xl flex items-center gap-2">
                    <span className="material-symbols-outlined text-sm text-green-600">check_circle</span>
                    <span className="font-bold text-green-700">Pipeline completed in {currentKolam.processingTime || 'N/A'}</span>
                  </div>
                  
                  {/* Pipeline version */}
                  <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl">
                    <span className="text-[10px] text-slate-400 uppercase block mb-1">Pipeline Version</span>
                    <span className="font-bold text-slate-700">{currentKolam.metadata?.pipelineVersion || 'Unknown'}</span>
                  </div>

                  {/* Steps completed */}
                  <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl">
                    <span className="text-[10px] text-slate-400 uppercase block mb-1">Processing Steps ({pipelineSteps.length})</span>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {(currentKolam.metadata?.processingSteps || pipelineSteps).slice(0, 10).map((step, i) => (
                        <span key={i} className="px-2 py-0.5 bg-purple-100 text-purple-700 text-[9px] font-bold rounded-lg">{step}</span>
                      ))}
                      {(currentKolam.metadata?.processingSteps || []).length > 10 && (
                        <span className="px-2 py-0.5 bg-slate-200 text-slate-500 text-[9px] font-bold rounded-lg">+{(currentKolam.metadata?.processingSteps || []).length - 10} more</span>
                      )}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-2">
                  <div className="h-2 bg-slate-200 rounded-full overflow-hidden">
                    <div className="h-full bg-gradient-to-r from-purple-500 to-pink-500 rounded-full transition-all duration-300 animate-pulse" style={{ width: `${processingProgress}%` }} />
                  </div>
                  <p className="text-xs text-slate-500 font-mono">{processingStage}</p>
                </div>
              )}
            </div>
          )}

          {/* Classification Results */}
          {currentKolam && (
            <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="glass-card rounded-3xl p-6 shadow-xl space-y-4">
              <h3 className="text-lg font-bold text-slate-800 font-display flex items-center gap-2">
                <span className="material-symbols-outlined text-purple-600">auto_awesome</span>
                Classification Result
              </h3>
              
              <div className="p-4 bg-gradient-to-r from-purple-500/10 to-pink-500/10 border border-purple-500/20 rounded-2xl">
                <div className="text-[10px] font-bold text-purple-600 uppercase tracking-widest mb-1">Detected Pattern Type</div>
                <div className="text-2xl font-black text-purple-600 uppercase">{currentKolam.category}</div>
                <div className="text-xs text-slate-500 font-bold mt-1">
                  Confidence: <span className="text-purple-600">{(currentKolam.confidence * 100).toFixed(1)}%</span>
                  &nbsp;•&nbsp; Sub-type: <span className="text-purple-600">{currentKolam.subType}</span>
                </div>
              </div>

              {/* Quick stats grid */}
              <div className="grid grid-cols-2 gap-3">
                {[
                  { label: 'Dot Grid', value: currentKolam.dotGrid?.gridLabel || 'N/A', icon: 'grid_on' },
                  { label: 'Strokes Found', value: currentKolam.contours?.strokeCount || 0, icon: 'gesture' },
                  { label: 'Symmetry', value: currentKolam.symmetry?.symmetryType || 'N/A', icon: 'sync' },
                  { label: 'Difficulty', value: `${currentKolam.difficulty?.score || 'N/A'}/10`, icon: 'bar_chart' },
                  { label: 'Graph Nodes', value: currentKolam.graph?.stats?.nodeCount || 0, icon: 'hub' },
                  { label: 'Image Size', value: `${currentKolam.dimensions?.width}×${currentKolam.dimensions?.height}`, icon: 'aspect_ratio' },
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

              {/* Color palette preview */}
              {currentKolam.colorPalette && currentKolam.colorPalette.length > 0 && (
                <div>
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-2">Extracted Palette</span>
                  <div className="flex gap-1.5">
                    {currentKolam.colorPalette.slice(0, 5).map((c, i) => (
                      <div key={i} className="flex flex-col items-center gap-1">
                        <span className="w-8 h-8 rounded-lg border border-slate-200 shadow-sm" style={{ backgroundColor: c.hex }} title={`${c.name}: ${c.hex}`} />
                        <span className="text-[8px] text-slate-400 font-mono">{c.percentage}%</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </motion.div>
          )}

          {/* Error display */}
          {error && (
            <div className="glass-card rounded-3xl p-6 border-red-200 bg-red-50 text-red-600 text-sm font-bold">
              <span className="material-symbols-outlined text-sm mr-1">error</span>
              {error}
            </div>
          )}

          {/* Empty state */}
          {!selectedFile && !currentKolam && (
            <div className="glass-card rounded-3xl p-8 shadow-xl text-center">
              <span className="material-symbols-outlined text-5xl text-slate-300 mb-3">upload_file</span>
              <h3 className="text-lg font-bold text-slate-600 mb-2 font-display">No Pattern Loaded</h3>
              <p className="text-xs text-slate-400 max-w-xs mx-auto">
                Upload a hand-drawn kolam or rangoli image to activate the centralized AI analysis pipeline across all workspaces.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default UploadPreprocess;
