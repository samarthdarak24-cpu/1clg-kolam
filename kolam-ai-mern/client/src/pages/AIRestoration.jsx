import React, { useState } from 'react';
import { motion } from 'framer-motion';
import useKolamStore from '../services/store';
import UploadRequiredBanner from '../components/UploadRequiredBanner';

const AIRestoration = () => {
  const { currentKolam } = useKolamStore();
  const [showOriginal, setShowOriginal] = useState(false);

  if (!currentKolam) {
    return (
      <div className="p-6 max-w-7xl mx-auto min-h-screen bg-gray-50/50">
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}
          className="mb-8 bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
          <h1 className="text-4xl font-black mb-2 text-amber-600 flex items-center gap-3">
            <span className="material-symbols-outlined text-4xl">healing</span>
            AI Restoration Engine
          </h1>
          <p className="text-gray-500 font-medium">Inpaint missing lines, repair topological breaks, and restore heritage designs.</p>
        </motion.div>
        <UploadRequiredBanner featureName="AI Restoration" />
      </div>
    );
  }

  const restoration = currentKolam.restoration || {
    restoredImageUrl: currentKolam.imageUrl, repairedEdgeCount: 0, predictedSymmetry: 0, confidence: 0
  };

  return (
    <div className="p-6 max-w-7xl mx-auto min-h-screen text-gray-800 bg-gray-50/50">
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}
        className="mb-8 bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
        <h1 className="text-4xl font-black mb-2 text-amber-600 flex items-center gap-3">
          <span className="material-symbols-outlined text-4xl">healing</span>
          AI Restoration Engine
        </h1>
        <p className="text-gray-500 font-medium">
          ControlNet & Diffusion inpainting for broken or faded kolam artifacts.
        </p>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Before / After Slider */}
        <div className="lg:col-span-2 bg-white rounded-2xl shadow-xl p-6 border border-gray-100">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
              <span className="material-symbols-outlined text-amber-500">compare</span>
              Restoration Preview
            </h2>
            <button
              onMouseDown={() => setShowOriginal(true)}
              onMouseUp={() => setShowOriginal(false)}
              onMouseLeave={() => setShowOriginal(false)}
              onTouchStart={() => setShowOriginal(true)}
              onTouchEnd={() => setShowOriginal(false)}
              className="px-4 py-2 bg-amber-50 text-amber-700 font-bold rounded-xl border border-amber-200 active:bg-amber-100 select-none"
            >
              Hold for Original
            </button>
          </div>
          
          <div className="relative rounded-2xl overflow-hidden border border-gray-100 bg-gray-50 flex items-center justify-center min-h-[400px]">
            <img 
              src={showOriginal ? currentKolam.imageUrl : restoration.restoredImageUrl} 
              alt="Restoration" 
              className={`w-full h-full object-contain transition-all duration-300 ${!showOriginal ? 'contrast-125 saturate-110' : 'opacity-80 grayscale-[30%]'}`}
            />
            
            <div className="absolute top-4 left-4 px-3 py-1 bg-black/50 backdrop-blur-sm text-white font-bold rounded-lg text-sm">
              {showOriginal ? 'Original Image' : 'AI Restored Output'}
            </div>
          </div>
        </div>

        {/* Stats & Tools */}
        <div className="space-y-6">
          <div className="bg-white rounded-2xl shadow-xl p-6 border border-gray-100">
            <h2 className="text-xl font-bold text-gray-800 mb-6">Repair Analytics</h2>
            
            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-sm font-bold text-gray-600 mb-1">
                  <span>Repaired Edges</span>
                  <span className="text-amber-600">{restoration.repairedEdgeCount} lines</span>
                </div>
                <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                  <div className="h-full bg-amber-400 rounded-full" style={{ width: `${Math.min(100, restoration.repairedEdgeCount * 20)}%` }}></div>
                </div>
              </div>

              <div>
                <div className="flex justify-between text-sm font-bold text-gray-600 mb-1">
                  <span>Predicted Symmetry</span>
                  <span className="text-amber-600">{Math.round(restoration.predictedSymmetry * 100)}%</span>
                </div>
                <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                  <div className="h-full bg-amber-500 rounded-full" style={{ width: `${restoration.predictedSymmetry * 100}%` }}></div>
                </div>
              </div>

              <div>
                <div className="flex justify-between text-sm font-bold text-gray-600 mb-1">
                  <span>Inpainting Confidence</span>
                  <span className="text-amber-600">{Math.round(restoration.confidence * 100)}%</span>
                </div>
                <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                  <div className="h-full bg-amber-600 rounded-full" style={{ width: `${restoration.confidence * 100}%` }}></div>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-amber-500 to-orange-600 rounded-2xl shadow-xl p-6 text-white relative overflow-hidden">
            <span className="material-symbols-outlined absolute -right-6 -bottom-6 text-9xl text-amber-900/20">magic_button</span>
            <h3 className="font-bold mb-2">How it works</h3>
            <p className="text-sm text-amber-100 mb-4">
              The AI uses Stable Diffusion with ControlNet conditioned on the extracted edge map and graph topology to intelligently fill in missing paths while strictly adhering to Eulerian cycle constraints.
            </p>
          </div>
        </div>

      </div>
    </div>
  );
};

export default AIRestoration;
