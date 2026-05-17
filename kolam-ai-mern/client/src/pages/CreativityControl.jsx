import React, { useState } from 'react';
import { motion } from 'framer-motion';
import useKolamStore from '../services/store';
import UploadRequiredBanner from '../components/UploadRequiredBanner';

const CreativityControl = () => {
  const { currentKolam } = useKolamStore();
  const [creativity, setCreativity] = useState(50);
  const [symmetry, setSymmetry] = useState(90);

  if (!currentKolam) {
    return (
      <div className="p-6 max-w-7xl mx-auto min-h-screen bg-gray-50/50">
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}
          className="mb-8 bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
          <h1 className="text-4xl font-black mb-2 text-fuchsia-600 flex items-center gap-3">
            <span className="material-symbols-outlined text-4xl">tune</span>
            AI Creativity Control
          </h1>
          <p className="text-gray-500 font-medium">Balance traditional strictness with experimental generative freedom.</p>
        </motion.div>
        <UploadRequiredBanner featureName="Creativity Control" />
      </div>
    );
  }

  return (
    <div className="p-6 max-w-7xl mx-auto min-h-screen text-gray-800 bg-gray-50/50">
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}
        className="mb-8 bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
        <h1 className="text-4xl font-black mb-2 text-fuchsia-600 flex items-center gap-3">
          <span className="material-symbols-outlined text-4xl">tune</span>
          Creativity Control System
        </h1>
        <p className="text-gray-500 font-medium">
          Fine-tune the weights governing the generative diffusion model.
        </p>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Sliders */}
        <div className="space-y-6">
          <div className="bg-white rounded-2xl shadow-xl p-6 border border-gray-100">
            <h2 className="text-xl font-bold text-gray-800 mb-6 flex items-center gap-2">
              <span className="material-symbols-outlined text-fuchsia-500">sliders</span>
              Generation Parameters
            </h2>
            
            <div className="space-y-8">
              {/* Creativity Slider */}
              <div>
                <div className="flex justify-between mb-2">
                  <span className="font-bold text-gray-700">Creativity / Temperature</span>
                  <span className="font-mono text-fuchsia-600 font-bold">{creativity}%</span>
                </div>
                <input 
                  type="range" min="0" max="100" value={creativity} 
                  onChange={(e) => setCreativity(parseInt(e.target.value))}
                  className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-fuchsia-600"
                />
                <div className="flex justify-between mt-1 text-xs font-bold text-gray-400 uppercase">
                  <span>Traditional</span>
                  <span>Experimental</span>
                </div>
              </div>

              {/* Symmetry Strictness Slider */}
              <div>
                <div className="flex justify-between mb-2">
                  <span className="font-bold text-gray-700">Symmetry Strictness</span>
                  <span className="font-mono text-fuchsia-600 font-bold">{symmetry}%</span>
                </div>
                <input 
                  type="range" min="0" max="100" value={symmetry} 
                  onChange={(e) => setSymmetry(parseInt(e.target.value))}
                  className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-fuchsia-600"
                />
                <div className="flex justify-between mt-1 text-xs font-bold text-gray-400 uppercase">
                  <span>Loose</span>
                  <span>Mathematical</span>
                </div>
              </div>

              {/* Cultural Constraints */}
              <div className="p-4 bg-gray-50 rounded-xl border border-gray-100 flex justify-between items-center">
                <div>
                  <h3 className="font-bold text-gray-800">Cultural Constraints</h3>
                  <p className="text-xs text-gray-500">Lock regional motif generation.</p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input type="checkbox" className="sr-only peer" defaultChecked />
                  <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-fuchsia-600"></div>
                </label>
              </div>

              <button className="w-full py-4 bg-fuchsia-600 text-white rounded-xl font-bold hover:bg-fuchsia-700 transition-colors flex items-center justify-center gap-2 shadow-lg shadow-fuchsia-200">
                <span className="material-symbols-outlined">auto_fix_high</span>
                Generate Variant
              </button>
            </div>
          </div>
        </div>

        {/* Live Preview */}
        <div className="bg-white rounded-2xl shadow-xl p-6 border border-gray-100 flex flex-col items-center justify-center relative overflow-hidden">
          <div className="absolute top-4 left-4 z-10 px-3 py-1 bg-white/80 backdrop-blur text-fuchsia-700 font-bold text-sm rounded-lg border border-fuchsia-100 shadow-sm">
            Live Parameter Preview
          </div>
          
          <img 
            src={currentKolam.imageUrl} 
            alt="Preview" 
            className="w-full max-h-[400px] object-contain transition-all duration-300"
            style={{
              filter: `hue-rotate(${creativity * 1.5}deg) saturate(${100 + (creativity / 2)}%) contrast(${100 + (symmetry / 5)}%) blur(${creativity > 80 ? '1px' : '0px'})`
            }}
          />
          
          <div className="absolute bottom-4 inset-x-4">
            <div className="bg-black/70 backdrop-blur p-4 rounded-xl text-white text-xs font-mono flex justify-between items-center">
              <div>
                <span className="text-gray-400 block mb-1">Current State</span>
                <span className="text-fuchsia-400">Stable Diffusion Base + LoRA</span>
              </div>
              <div className="text-right">
                <span className="text-gray-400 block mb-1">Est. Generation Time</span>
                <span className="font-bold">4.2s</span>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default CreativityControl;
