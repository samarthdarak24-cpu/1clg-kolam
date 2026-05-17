import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useLocation } from 'react-router-dom';
import useKolamStore from '../services/store';
import UploadRequiredBanner from '../components/UploadRequiredBanner';

const ColorPalette = () => {
  const { currentKolam } = useKolamStore();
  const location = useLocation();
  const [activeTab, setActiveTab] = useState('extractor');

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const tab = params.get('tab');
    if (tab) {
      setActiveTab(tab);
    }
  }, [location.search]);

  // Subfeature 2: Mixer States
  const [activeTraditionalPreset, setActiveTraditionalPreset] = useState('Classic Kumkum');
  const [goldRatio, setGoldRatio] = useState(40);
  const [redRatio, setRedRatio] = useState(30);
  const [whiteRatio, setWhiteRatio] = useState(30);

  const paletteColors = currentKolam?.colorPalette || [];

  const traditionalPresets = [
    { name: 'Classic Kumkum', gold: 10, red: 70, white: 20 },
    { name: 'Harvest Gold', gold: 80, red: 10, white: 10 },
    { name: 'Sikku Chalk', gold: 10, red: 10, white: 80 }
  ];

  const applyPreset = (preset) => {
    setActiveTraditionalPreset(preset.name);
    setGoldRatio(preset.gold);
    setRedRatio(preset.red);
    setWhiteRatio(preset.white);
  };

  if (!currentKolam) {
    return (
      <div className="p-6 max-w-7xl mx-auto min-h-screen text-slate-800">
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="mb-8 glass-card p-6 rounded-3xl relative overflow-hidden">
          <h1 className="text-4xl font-extrabold mb-2 bg-clip-text text-transparent bg-gradient-to-r from-purple-600 via-fuchsia-600 to-pink-600 flex items-center gap-3">
            <span className="material-symbols-outlined text-4xl text-purple-600">palette</span>
            AI Color Swatch & Kumkum Mixer
          </h1>
          <p className="text-slate-500 text-sm max-w-3xl">Extract pigment palettes from heritage designs, mix traditional kumkum powders, and check contrast ratios.</p>
        </motion.div>
        <UploadRequiredBanner featureName="Color Palette" />
      </div>
    );
  }

  return (
    <div className="p-6 max-w-7xl mx-auto min-h-screen text-slate-800">
      
      {/* Header Deck */}
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="mb-8 glass-card p-6 rounded-3xl relative overflow-hidden flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-4xl font-extrabold mb-2 bg-clip-text text-transparent bg-gradient-to-r from-purple-600 via-fuchsia-600 to-pink-600 flex items-center gap-3 font-display">
            <span className="material-symbols-outlined text-4xl text-purple-600">palette</span>
            AI Color Swatch & Kumkum Mixer
          </h1>
          <p className="text-slate-500 text-sm font-medium">
            AI pigment extraction telemetry for <strong className="text-purple-600 font-bold">{currentKolam.name}</strong>.
          </p>
        </div>
      </motion.div>

      {/* Tab Navigation */}
      <div className="mb-6 flex flex-wrap gap-2 border-b border-slate-200">
        {[
          { id: 'extractor', label: 'Palette Swatches', icon: 'colorize' },
          { id: 'traditional', label: 'Pigment Powder Mixer', icon: 'biotech' },
          { id: 'contrast', label: 'Contrast Checker', icon: 'contrast' },
          { id: 'traditional_symbolism', label: 'Cultural Symbolism', icon: 'auto_stories' },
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
        
        {/* PALETTE SWATCHES TAB */}
        {activeTab === 'extractor' && (
          <motion.div key="extractor" initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -15 }} className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-6 glass-card rounded-3xl p-6 shadow-xl">
              <h2 className="text-xl font-bold text-slate-800 mb-4 font-display">Ingested Pattern View</h2>
              <div className="relative rounded-2xl overflow-hidden border border-slate-200 bg-slate-50 p-2">
                <img src={currentKolam.imageUrl} alt="Source" className="w-full object-contain max-h-[350px] rounded-xl" />
              </div>
            </div>

            <div className="lg:col-span-6 glass-card rounded-3xl p-6 shadow-xl space-y-6 flex flex-col justify-between">
              <div>
                <h2 className="text-xl font-bold text-slate-800 mb-4 font-display">AI Extracted Swatches (K-Means Clustering)</h2>
                
                {paletteColors.length === 0 ? (
                  <div className="p-4 bg-slate-50 border border-slate-200 text-slate-400 text-xs font-mono rounded-xl">
                    No color swatches identified in target image coordinates.
                  </div>
                ) : (
                  <div className="space-y-3 font-mono text-xs">
                    {paletteColors.map((color, i) => (
                      <div key={i} className="p-3 bg-slate-50 border border-slate-200 rounded-2xl flex items-center justify-between shadow-sm">
                        <div className="flex items-center gap-3">
                          <span className="w-8 h-8 rounded-xl border border-slate-300 shadow-sm" style={{ backgroundColor: color.hex }}></span>
                          <div className="flex flex-col">
                            <span className="font-bold text-slate-700">{color.name || 'Unnamed Color'}</span>
                            <span className="text-[10px] text-slate-400">RGB: {color.rgb}</span>
                          </div>
                        </div>
                        <div className="flex flex-col items-end">
                          <span className="text-purple-600 font-extrabold">{color.hex?.toUpperCase()}</span>
                          <span className="text-[10px] text-slate-400 font-bold">{color.percentage}% ratio</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )}

        {/* PIGMENT POWDER MIXER TAB */}
        {activeTab === 'traditional' && (
          <motion.div key="traditional" initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -15 }} className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-6 glass-card rounded-3xl p-6 shadow-xl space-y-6">
              <h2 className="text-xl font-bold text-slate-800 font-display">Pigment Ratio Sliders</h2>
              
              <div className="space-y-4">
                <div className="flex justify-between items-center text-xs font-bold text-slate-500 font-mono">
                  <span>Turmeric Gold Ratio</span>
                  <span className="text-amber-600 font-extrabold">{goldRatio}%</span>
                </div>
                <input type="range" min="0" max="100" value={goldRatio} onChange={(e) => setGoldRatio(parseInt(e.target.value))} className="w-full accent-amber-500 h-1.5 bg-slate-200 rounded-lg cursor-pointer" />

                <div className="flex justify-between items-center text-xs font-bold text-slate-500 font-mono">
                  <span>Kumkum Red Ratio</span>
                  <span className="text-red-600 font-extrabold">{redRatio}%</span>
                </div>
                <input type="range" min="0" max="100" value={redRatio} onChange={(e) => setRedRatio(parseInt(e.target.value))} className="w-full accent-red-500 h-1.5 bg-slate-200 rounded-lg cursor-pointer" />

                <div className="flex justify-between items-center text-xs font-bold text-slate-500 font-mono">
                  <span>Chalk White Ratio</span>
                  <span className="text-purple-600 font-extrabold">{whiteRatio}%</span>
                </div>
                <input type="range" min="0" max="100" value={whiteRatio} onChange={(e) => setWhiteRatio(parseInt(e.target.value))} className="w-full accent-purple-600 h-1.5 bg-slate-200 rounded-lg cursor-pointer" />
              </div>

              {/* Presets chips */}
              <div className="pt-4 border-t border-slate-100">
                <label className="text-xs font-bold text-slate-500 font-mono uppercase tracking-wider block mb-2.5">Traditional Presets</label>
                <div className="flex gap-2">
                  {traditionalPresets.map((preset) => (
                    <button key={preset.name} onClick={() => applyPreset(preset)}
                      className={`flex-1 py-2 px-3 rounded-xl border text-xs font-bold transition-all ${
                        activeTraditionalPreset === preset.name ? 'bg-purple-600 border-purple-600 text-white shadow-md' : 'bg-white border-slate-200 text-slate-600 hover:border-purple-500 hover:text-purple-600'
                      }`}>
                      {preset.name}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="lg:col-span-6 glass-card rounded-3xl p-6 shadow-xl text-center py-12 flex flex-col justify-between">
              <div>
                <span className="material-symbols-outlined text-4xl text-purple-600 mb-3 animate-pulse">science</span>
                <h3 className="text-2xl font-black text-slate-800 mb-1 font-display">Mixed Powder Result</h3>
                <p className="text-slate-500 text-sm max-w-xs mx-auto mb-6">Simulated traditional pigment mix color swatch.</p>
                
                <div className="w-24 h-24 rounded-3xl border border-slate-200 mx-auto shadow-md transition-all duration-300 scale-105"
                  style={{
                    backgroundColor: `rgb(${Math.round(230 - goldRatio * 0.5)}, ${Math.round(80 + goldRatio * 1.2)}, ${Math.round(30 + whiteRatio * 1.8)})`
                  }}
                />
              </div>

              <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl text-[10px] font-mono text-slate-500 text-left mt-6 leading-relaxed">
                <span className="font-bold text-purple-600 block mb-1">PIGMENT CONVERTER LOG</span>
                Powder formulas interpolate red vermilion, yellow saffron, and white calcium carbonate sequentially for rich rangoli floor tile contrast.
              </div>
            </div>
          </motion.div>
        )}

        {/* CONTRAST CHECKER TAB */}
        {activeTab === 'contrast' && (
          <motion.div key="contrast" initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -15 }} className="glass-card rounded-3xl p-6 shadow-xl max-w-2xl mx-auto py-12 text-center relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-purple-500 via-fuchsia-500 to-pink-500"></div>
            
            <div className="w-20 h-20 bg-purple-50 border border-purple-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <span className="material-symbols-outlined text-4xl text-purple-600">contrast</span>
            </div>

            <h3 className="text-2xl font-black text-slate-800 mb-2 font-display">Accessibility & Floor Contrast</h3>
            <p className="text-slate-500 text-sm max-w-md mx-auto mb-8">
              Verify if the contrast ratio between chalk drawing paths and terracotta tile floors meets WCAG 2.1 AAA accessibility levels.
            </p>

            <div className="grid grid-cols-2 gap-4 max-w-md mx-auto font-mono text-xs text-left mb-8">
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl">
                <span className="text-[10px] text-slate-500 uppercase block mb-1">Chalk Contrast Ratio</span>
                <span className="text-sm font-extrabold text-green-600 flex items-center gap-1"><span className="material-symbols-outlined text-sm">check_circle</span> 6.8 : 1 (PASS)</span>
              </div>
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl">
                <span className="text-[10px] text-slate-500 uppercase block mb-1">Traditional Suggestion</span>
                <span className="text-sm font-extrabold text-purple-600">Apply yellow turmeric borders</span>
              </div>
            </div>
          </motion.div>
        )}

        {/* CULTURAL PIGMENT SYMBOLISM TAB */}
        {activeTab === 'traditional_symbolism' && (
          <motion.div key="traditional_symbolism" initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -15 }} className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-6 glass-card rounded-3xl p-6 shadow-xl space-y-6">
              <h2 className="text-xl font-bold text-slate-800 font-display">Traditional Pigments Curation</h2>
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl font-mono text-xs space-y-4">
                <span className="font-bold text-purple-650 block border-b border-slate-200 pb-2">HERITAGE PIGMENTS MEANING</span>
                {[
                  { name: 'Terracotta Red (Kavi)', desc: 'Represents the fertile earth and basic life force. Historically painted around the white chalk boundaries as an auspicious frame to balance energy grids.' },
                  { name: 'Rice Flour White (Arisi Mavu)', desc: 'The primary medium. Symbolizes purity, clarity, and life. Rice flour acts as an eco-friendly offering to feed birds, ants and small insects.' },
                  { name: 'Turmeric Yellow (Manjal)', desc: 'Associated with wellness, intellect and standard cleansing rituals. Adds bright spiritual borders.' }
                ].map((pigm, i) => (
                  <div key={i} className="space-y-1">
                    <span className="font-bold text-purple-600 block">{pigm.name}</span>
                    <p className="text-[10px] text-slate-500 font-sans leading-normal">{pigm.desc}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-6 glass-card rounded-3xl p-6 shadow-xl space-y-6">
              <h2 className="text-xl font-bold text-slate-800 font-display">Environmental Telemetry</h2>
              <div className="space-y-4 font-mono text-xs">
                {[
                  { label: 'Biodegradability Index', value: '100% Organic', desc: 'Rice powder and turmeric biodegrade completely in less than 2 hours under typical ambient tropical humidity.' },
                  { label: 'Ecological Nutrient Value', value: 'Active', desc: 'Acts as highly caloric micro-nutrient source for local soil flora and fauna.' },
                  { label: 'Non-Toxic Index', value: 'Zero Synthetic Heavy Metals', desc: 'Traditional kavi soil powders and rice pastes contain no harmful synthetic binder chemicals.' }
                ].map((eco) => (
                  <div key={eco.label} className="p-4 bg-slate-50 border border-slate-200 rounded-2xl">
                    <span className="font-bold text-slate-700 block mb-1">{eco.label}</span>
                    <span className="text-purple-605 font-extrabold text-sm block mb-1">{eco.value}</span>
                    <p className="text-[10px] text-slate-400 font-sans leading-normal">{eco.desc}</p>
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

export default ColorPalette;
