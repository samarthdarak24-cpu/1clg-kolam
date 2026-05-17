import React, { useState } from 'react';
import { motion } from 'framer-motion';
import useKolamStore from '../services/store';
import UploadRequiredBanner from '../components/UploadRequiredBanner';

const AdvancedEuler = () => {
  const { currentKolam } = useKolamStore();
  const [isPlaying, setIsPlaying] = useState(false);

  if (!currentKolam) {
    return (
      <div className="p-6 max-w-7xl mx-auto min-h-screen bg-gray-50/50">
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}
          className="mb-8 bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
          <h1 className="text-4xl font-black mb-2 text-emerald-600 flex items-center gap-3">
            <span className="material-symbols-outlined text-4xl">route</span>
            Advanced Euler Optimization
          </h1>
          <p className="text-gray-500 font-medium">Mathematical pathing, efficiency scoring, and cycle decomposition.</p>
        </motion.div>
        <UploadRequiredBanner featureName="Euler Optimization" />
      </div>
    );
  }

  const euler = currentKolam.eulerAnalytics || {
    optimalStrokeOrder: [], penLiftCount: 1, efficiencyScore: 0, traversalType: 'Unknown', humanDrawingTimeEst: '0s'
  };

  return (
    <div className="p-6 max-w-7xl mx-auto min-h-screen text-gray-800 bg-gray-50/50">
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}
        className="mb-8 bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
        <h1 className="text-4xl font-black mb-2 text-emerald-600 flex items-center gap-3">
          <span className="material-symbols-outlined text-4xl">route</span>
          Advanced Euler Optimization
        </h1>
        <p className="text-gray-500 font-medium">
          Topological path analysis for human-efficient drawing optimization.
        </p>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Traversal Simulator */}
        <div className="lg:col-span-8 bg-white rounded-2xl shadow-xl p-6 border border-gray-100 flex flex-col">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
              <span className="material-symbols-outlined text-emerald-500">draw</span>
              Traversal Simulator
            </h2>
            <button
              onClick={() => setIsPlaying(!isPlaying)}
              className="px-4 py-2 bg-emerald-100 text-emerald-700 font-bold rounded-xl flex items-center gap-2 hover:bg-emerald-200 transition-colors"
            >
              <span className="material-symbols-outlined">{isPlaying ? 'pause' : 'play_arrow'}</span>
              {isPlaying ? 'Pause Simulation' : 'Start Simulation'}
            </button>
          </div>
          
          <div className="relative flex-1 bg-gray-900 rounded-2xl overflow-hidden border border-gray-200 flex items-center justify-center min-h-[400px]">
            {/* Displaying original vectors with glowing effect to simulate pathing */}
            {currentKolam.vectors?.svgString ? (
              <div 
                className={`w-full h-full p-8 flex items-center justify-center ${isPlaying ? 'opacity-100' : 'opacity-40'}`}
                dangerouslySetInnerHTML={{ __html: currentKolam.vectors.svgString.replace(/stroke="#0a6cf1"/g, 'stroke="#10b981"') }}
              />
            ) : (
              <img src={currentKolam.skeletonImageUrl || currentKolam.processedImageUrl} alt="Skeleton" className={`w-full h-full object-contain ${isPlaying ? 'animate-pulse' : 'opacity-50'}`} />
            )}
            
            <div className="absolute bottom-4 left-4 right-4 p-4 bg-black/60 backdrop-blur-md rounded-xl text-white font-mono text-xs flex justify-between">
              <span>Status: {isPlaying ? 'Calculating optimal cycle...' : 'Idle'}</span>
              <span>Algorithm: Fleury's Modification</span>
            </div>
          </div>
        </div>

        {/* Efficiency Stats */}
        <div className="lg:col-span-4 space-y-6">
          
          <div className="bg-white rounded-2xl shadow-xl p-6 border border-gray-100">
            <h2 className="text-xl font-bold text-gray-800 mb-6">Efficiency Analytics</h2>
            
            <div className="relative w-40 h-40 mx-auto mb-6">
              <svg className="w-full h-full transform -rotate-90">
                <circle cx="80" cy="80" r="70" fill="none" stroke="#f3f4f6" strokeWidth="12" />
                <circle cx="80" cy="80" r="70" fill="none" stroke="#10b981" strokeWidth="12" 
                  strokeDasharray={`${(euler.efficiencyScore / 100) * 440} 440`} className="transition-all duration-1000" />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-4xl font-black text-gray-800">{euler.efficiencyScore}</span>
                <span className="text-xs font-bold text-gray-400 uppercase">Score</span>
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex justify-between p-3 bg-gray-50 rounded-xl border border-gray-100">
                <span className="font-medium text-gray-600">Traversal Type</span>
                <span className="font-bold text-emerald-600">{euler.traversalType}</span>
              </div>
              <div className="flex justify-between p-3 bg-gray-50 rounded-xl border border-gray-100">
                <span className="font-medium text-gray-600">Required Pen Lifts</span>
                <span className="font-bold text-emerald-600">{euler.penLiftCount}</span>
              </div>
              <div className="flex justify-between p-3 bg-gray-50 rounded-xl border border-gray-100">
                <span className="font-medium text-gray-600">Est. Drawing Time</span>
                <span className="font-bold text-emerald-600">{euler.humanDrawingTimeEst}</span>
              </div>
            </div>
          </div>

          <div className="bg-emerald-600 rounded-2xl shadow-xl p-6 text-white relative overflow-hidden">
            <span className="material-symbols-outlined absolute -right-6 -bottom-6 text-9xl text-emerald-500/30">functions</span>
            <h3 className="font-bold mb-2">Graph Metrics</h3>
            <p className="text-sm text-emerald-100 mb-4">
              Kolams are modeled as undirected graphs. To be drawn continuously (an Eulerian cycle), every dot (node) must have an even number of intersecting curves (edges).
            </p>
            <div className="grid grid-cols-2 gap-2 text-center">
              <div className="bg-black/20 p-2 rounded-lg">
                <div className="text-xs text-emerald-200">Odd Nodes</div>
                <div className="font-bold">{currentKolam.graph?.euler?.oddVertices || 0}</div>
              </div>
              <div className="bg-black/20 p-2 rounded-lg">
                <div className="text-xs text-emerald-200">Graph Density</div>
                <div className="font-bold">{currentKolam.graph?.stats?.density || 0}</div>
              </div>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
};

export default AdvancedEuler;
