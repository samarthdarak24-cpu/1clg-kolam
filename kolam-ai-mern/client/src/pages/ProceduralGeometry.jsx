import React, { useState } from 'react';
import { motion } from 'framer-motion';
import useKolamStore from '../services/store';
import UploadRequiredBanner from '../components/UploadRequiredBanner';

const ProceduralGeometry = () => {
  const { currentKolam } = useKolamStore();
  const [depth, setDepth] = useState(3);

  if (!currentKolam) {
    return (
      <div className="p-6 max-w-7xl mx-auto min-h-screen bg-gray-50/50">
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}
          className="mb-8 bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
          <h1 className="text-4xl font-black mb-2 text-lime-600 flex items-center gap-3">
            <span className="material-symbols-outlined text-4xl">account_tree</span>
            Shape Grammar & Procedural Geometry
          </h1>
          <p className="text-gray-500 font-medium">L-systems, recursive geometry, and procedural shape growth.</p>
        </motion.div>
        <UploadRequiredBanner featureName="Procedural Geometry" />
      </div>
    );
  }

  const procedural = currentKolam.procedural || {
    proceduralAxiom: 'F', recursiveDepth: 3, growthRules: {}, mathematicalConstraints: []
  };

  return (
    <div className="p-6 max-w-7xl mx-auto min-h-screen text-gray-800 bg-gray-50/50">
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}
        className="mb-8 bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
        <h1 className="text-4xl font-black mb-2 text-lime-600 flex items-center gap-3">
          <span className="material-symbols-outlined text-4xl">account_tree</span>
          Shape Grammar Engine
        </h1>
        <p className="text-gray-500 font-medium">
          Recursive L-System generation preserving kolam symmetry rules.
        </p>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* L-System Visualizer */}
        <div className="lg:col-span-8 bg-white rounded-2xl shadow-xl p-6 border border-gray-100 flex flex-col">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
              <span className="material-symbols-outlined text-lime-500">park</span>
              Recursive Growth View
            </h2>
            <div className="flex items-center gap-3 bg-gray-50 px-4 py-2 rounded-xl border border-gray-100">
              <span className="text-sm font-bold text-gray-500">Depth: {depth}</span>
              <input 
                type="range" min="1" max="5" value={depth} 
                onChange={(e) => setDepth(parseInt(e.target.value))}
                className="w-24 accent-lime-600"
              />
            </div>
          </div>
          
          <div className="relative flex-1 bg-[#1a1c23] rounded-2xl overflow-hidden border border-gray-200 flex items-center justify-center min-h-[400px]">
            {/* Visual simulation of growth. In reality this would be a canvas drawing the L-System */}
            <div 
              className="transition-all duration-500"
              style={{ transform: `scale(${1 + (depth * 0.2)})`, opacity: 0.8 }}
            >
              <img src={currentKolam.processedImageUrl} alt="Growth" className="max-w-[200px] filter invert sepia saturate-200 hue-rotate-[50deg] mix-blend-screen" />
            </div>
            
            <div className="absolute top-4 right-4 flex gap-1">
              {[...Array(depth)].map((_, i) => (
                <div key={i} className="w-2 h-2 rounded-full bg-lime-400 shadow-[0_0_8px_rgba(163,230,53,0.8)]"></div>
              ))}
            </div>
          </div>
        </div>

        {/* Grammar Rules */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-white rounded-2xl shadow-xl p-6 border border-gray-100">
            <h2 className="text-xl font-bold text-gray-800 mb-6 flex items-center gap-2">
              <span className="material-symbols-outlined text-lime-500">code</span>
              L-System Parameters
            </h2>
            
            <div className="space-y-4">
              <div className="p-4 bg-gray-50 rounded-xl border border-gray-100">
                <span className="text-xs font-bold text-gray-400 uppercase">Axiom (Start State)</span>
                <div className="text-lg font-mono font-bold text-gray-800 mt-1 tracking-widest">{procedural.proceduralAxiom}</div>
              </div>

              <div className="p-4 bg-lime-50 rounded-xl border border-lime-100">
                <span className="text-xs font-bold text-lime-600 uppercase">Production Rules</span>
                <div className="mt-2 space-y-2">
                  {Object.entries(procedural.growthRules).map(([key, val]) => (
                    <div key={key} className="flex justify-between items-center bg-white px-3 py-2 rounded-lg font-mono text-sm border border-lime-100 shadow-sm">
                      <span className="font-bold text-gray-700">{key}</span>
                      <span className="material-symbols-outlined text-sm text-lime-400">arrow_forward</span>
                      <span className="font-bold text-lime-700 tracking-wider">{val}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-xl p-6 border border-gray-100">
            <h2 className="text-xl font-bold text-gray-800 mb-4">Constraints Maintained</h2>
            <div className="flex flex-wrap gap-2">
              {procedural.mathematicalConstraints.map((c, i) => (
                <div key={i} className="px-3 py-1.5 bg-gray-100 text-gray-700 font-bold text-sm rounded-lg flex items-center gap-2 border border-gray-200">
                  <span className="material-symbols-outlined text-sm text-lime-600">verified</span>
                  {c}
                </div>
              ))}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default ProceduralGeometry;
