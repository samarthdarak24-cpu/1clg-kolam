import React, { useState } from 'react';

const MainViewport = ({ image, analysisResults, isAnalyzing }) => {
  const [zoom, setZoom] = useState(1);
  const [showGrid, setShowGrid] = useState(false);
  const [showLayers, setShowLayers] = useState(true);

  const defaultImage = "https://images.unsplash.com/photo-1635070041078-e363dbe005cb?w=800&h=800&fit=crop";

  return (
    <div className="flex-1 relative overflow-hidden flex items-center justify-center p-8">
      <div className="absolute inset-0 opacity-[0.03]" style={{
        backgroundImage: 'radial-gradient(#3525cd 1px, transparent 1px)',
        backgroundSize: '24px 24px'
      }}></div>
      
      <div className="relative max-w-full max-h-full aspect-square w-full lg:w-4/5 xl:w-3/4 rounded-2xl overflow-hidden shadow-2xl border border-white/40 ring-1 ring-black/5 bg-black group">
        <img 
          alt="Analysis subject" 
          className="w-full h-full object-cover opacity-80" 
          src={image || defaultImage}
          style={{ transform: `scale(${zoom})` }}
        />
        
        {/* Analysis Overlay UI */}
        {showLayers && (
          <div className="absolute inset-0 pointer-events-none">
            <div className="absolute top-10 left-10 w-32 h-32 border-l-2 border-t-2 border-primary/60"></div>
            <div className="absolute top-10 right-10 w-32 h-32 border-r-2 border-t-2 border-primary/60"></div>
            <div className="absolute bottom-10 left-10 w-32 h-32 border-l-2 border-b-2 border-primary/60"></div>
            <div className="absolute bottom-10 right-10 w-32 h-32 border-r-2 border-b-2 border-primary/60"></div>
            
            {showGrid && (
              <>
                <div className="absolute top-1/2 left-0 right-0 h-[1px] bg-primary/20"></div>
                <div className="absolute top-0 bottom-0 left-1/2 w-[1px] bg-primary/20"></div>
              </>
            )}
            
            {/* Floating Data Points */}
            {analysisResults && (
              <>
                <div className="absolute top-[25%] left-[30%] glass-panel px-3 py-1 rounded-full flex items-center gap-2 border-primary/30">
                  <span className="w-2 h-2 rounded-full bg-primary"></span>
                  <span className="font-mono text-xs text-gray-800 font-bold">
                    P_VERTEX: {analysisResults.pVertex || '0.884'}
                  </span>
                </div>
                <div className="absolute bottom-[40%] right-[20%] glass-panel px-3 py-1 rounded-full flex items-center gap-2 border-primary/30">
                  <span className="w-2 h-2 rounded-full bg-primary"></span>
                  <span className="font-mono text-xs text-gray-800 font-bold">
                    NODE_DENSITY: {analysisResults.nodeDensity || 'High'}
                  </span>
                </div>
              </>
            )}
          </div>
        )}

        {/* Loading Overlay */}
        {isAnalyzing && (
          <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
            <div className="glass-panel px-6 py-4 rounded-xl flex items-center gap-3">
              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary"></div>
              <span className="text-white font-semibold">Analyzing Pattern...</span>
            </div>
          </div>
        )}

        {/* Viewport Controls */}
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 glass-panel p-2 rounded-full flex items-center gap-1 shadow-xl border-white/50">
          <button 
            className="material-symbols-outlined p-2 hover:bg-gray-100 rounded-full transition-colors text-gray-700"
            onClick={() => setZoom(Math.min(zoom + 0.1, 3))}
          >
            zoom_in
          </button>
          <button 
            className="material-symbols-outlined p-2 hover:bg-gray-100 rounded-full transition-colors text-gray-700"
            onClick={() => setZoom(Math.max(zoom - 0.1, 0.5))}
          >
            zoom_out
          </button>
          <div className="w-[1px] h-6 bg-gray-300 mx-1"></div>
          <button 
            className={`material-symbols-outlined p-2 hover:bg-gray-100 rounded-full transition-colors ${showGrid ? 'bg-primary text-white' : 'text-gray-700'}`}
            onClick={() => setShowGrid(!showGrid)}
          >
            grid_on
          </button>
          <button 
            className={`material-symbols-outlined p-2 hover:bg-gray-100 rounded-full transition-colors ${showLayers ? 'bg-primary text-white' : 'text-gray-700'}`}
            onClick={() => setShowLayers(!showLayers)}
          >
            layers
          </button>
          <div className="w-[1px] h-6 bg-gray-300 mx-1"></div>
          <button className="material-symbols-outlined p-2 bg-primary text-white rounded-full transition-all hover:bg-primary/90">
            fullscreen
          </button>
        </div>
      </div>
    </div>
  );
};

export default MainViewport;
