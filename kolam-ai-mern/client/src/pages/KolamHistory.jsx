import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const KolamHistory = () => {
  // Tab Selection (4 Subfeatures)
  // origin = Subfeature 1: Origin & Timeline
  // regional = Subfeature 2: Regional Variants Map
  // symbolism = Subfeature 3: Cultural Symbolism
  // math = Subfeature 4: Graph Theory & Mathematics
  const [activeTab, setActiveTab] = useState('origin');

  // Subfeature 2: Regional States
  const [selectedRegion, setSelectedRegion] = useState('Tamil Nadu');

  const timelineEvents = [
    { era: '300 BCE (Sangam Era)', title: 'Foundational Ancient Origins', desc: 'Preserved inside old Tamil literature records describing threshold powder designs protecting traditional households.' },
    { era: '800 CE (Bhakti Movement)', title: 'Sacred Household Preserves', desc: 'Prescribed inside devotional verses by female poets including Andal, weaving loops to welcome divine spirits.' },
    { era: '1900 CE (Colonial Survey)', title: 'Mathematical Recording', desc: 'European mathematicians record Sikku cycles, publishing complex topological patterns globally.' },
    { era: '2026 CE (MERN AI Era)', title: 'Modern Digitalization Preserves', desc: 'AI computer vision pipelines detect grids, preserve designs, and map mathematical vectors.' }
  ];

  const regionalMap = [
    { name: 'Tamil Nadu', alias: 'Pulli Kolam / Sikku', desc: 'Closed looped lines wrapping around coordinate dots, requiring perfect Eulerian cycles.' },
    { name: 'Andhra Pradesh', alias: 'Muggu Mandalas', desc: 'Vibrant geometric patterns featuring chalk lines and flowers, emphasizing floral grids.' },
    { name: 'Kerala', alias: 'Pookalam Designs', desc: 'Intricate circular layers composed of fresh flower petals laid out for Onam festivals.' },
    { name: 'Maharashtra', alias: 'Rangoli Art', desc: 'Freehand powder paintings using high-contrast colors and flour boundary layouts.' }
  ];

  const symbolismMotifs = [
    { title: 'Concentric Lotus', symbol: '🏵️', desc: 'Represents divine consciousness, spiritual abundance, and pure growth.' },
    { title: 'Sikku Loops (Endless Knot)', symbol: '♾️', desc: 'Represents structural continuity, cosmic eternity, and infinite life cycles.' },
    { title: 'Peacock Mural', symbol: '🦚', desc: 'Represents grace, structural elegance, and nature-inspired beauty.' }
  ];

  return (
    <div className="p-6 max-w-7xl mx-auto min-h-screen text-gray-800 bg-gray-50/50">
      
      {/* Header Banner */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8 bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4"
      >
        <div>
          <h1 className="text-4xl font-black mb-2 bg-gradient-to-r from-amber-600 via-yellow-600 to-amber-700 bg-clip-text text-transparent flex items-center gap-3">
            <span className="material-symbols-outlined text-4xl text-amber-600">history_edu</span>
            Heritage & Math History
          </h1>
          <p className="text-gray-500 font-medium">
            Explore the ancestral origins, diverse regional variants, cultural meanings, and mathematical theories behind Kolam.
          </p>
        </div>
        <div className="px-4 py-2 bg-amber-50 text-amber-600 border border-amber-100 rounded-xl font-bold text-sm">
          Feature #11 Complete (4 Subfeatures)
        </div>
      </motion.div>

      {/* Subfeature Tabs */}
      <div className="mb-6 flex flex-wrap gap-2 border-b border-gray-200">
        {[
          { id: 'origin', label: 'Origin & Timeline', icon: 'timeline' },
          { id: 'regional', label: 'Regional Variants', icon: 'map' },
          { id: 'symbolism', label: 'Cultural Symbolism', icon: 'brightness_7' },
          { id: 'math', label: 'Math & Graph Theory', icon: 'functions' }
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-2 px-6 py-3 font-bold text-sm transition-all border-b-2 outline-none ${
              activeTab === tab.id
                ? 'border-amber-600 text-amber-600 bg-white rounded-t-xl shadow-sm'
                : 'border-transparent text-gray-500 hover:text-gray-800'
            }`}
          >
            <span className="material-symbols-outlined text-lg">{tab.icon}</span>
            {tab.label}
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        
        {/* SUBFEATURE 1: ORIGIN & TIMELINE */}
        {activeTab === 'origin' && (
          <motion.div
            key="origin"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            className="bg-white rounded-2xl shadow-xl p-6 border border-gray-100 max-w-3xl mx-auto space-y-8"
          >
            <h2 className="text-2xl font-bold text-gray-800 border-b pb-3">Chronological Heritage Evolution</h2>
            
            <div className="relative border-l-2 border-amber-200 pl-6 ml-4 space-y-8">
              {timelineEvents.map((evt, idx) => (
                <div key={idx} className="relative">
                  {/* Timeline bullet */}
                  <div className="absolute -left-[33px] top-1 h-4 w-4 rounded-full bg-amber-500 border-2 border-white shadow-sm" />
                  
                  <span className="text-xs font-black text-amber-600 uppercase tracking-wider block mb-1">{evt.era}</span>
                  <h4 className="text-base font-bold text-gray-800 mb-1">{evt.title}</h4>
                  <p className="text-xs text-gray-500 leading-relaxed">{evt.desc}</p>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {/* SUBFEATURE 2: REGIONAL VARIANTS MAP */}
        {activeTab === 'regional' && (
          <motion.div
            key="regional"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-8"
          >
            {/* Region selectors */}
            <div className="lg:col-span-5 bg-white rounded-2xl shadow-xl p-6 border border-gray-100 space-y-3">
              <h3 className="font-bold text-gray-850 border-b pb-2 mb-2 text-sm">Select Variant</h3>
              {regionalMap.map((reg) => (
                <button
                  key={reg.name}
                  onClick={() => setSelectedRegion(reg.name)}
                  className={`w-full p-4 rounded-xl border text-left transition-colors outline-none font-bold text-xs flex justify-between items-center ${
                    selectedRegion === reg.name
                      ? 'border-amber-600 bg-amber-50/40 text-amber-650'
                      : 'border-gray-100 hover:bg-gray-50 text-gray-500'
                  }`}
                >
                  <span>{reg.name}</span>
                  <span className="text-[10px] text-gray-400 font-semibold">{reg.alias}</span>
                </button>
              ))}
            </div>

            {/* Region details */}
            <div className="lg:col-span-7 bg-white rounded-2xl shadow-xl p-6 border border-gray-100 flex flex-col justify-between min-h-[300px]">
              {selectedRegion ? (
                <div>
                  <h3 className="font-bold text-gray-800 text-lg border-b border-gray-150 pb-2 mb-4">
                    {selectedRegion} - {regionalMap.find(r => r.name === selectedRegion)?.alias}
                  </h3>
                  <p className="text-xs text-gray-500 leading-relaxed font-semibold">
                    {regionalMap.find(r => r.name === selectedRegion)?.desc}
                  </p>
                </div>
              ) : (
                <div className="text-center py-16 text-gray-400">
                  <span className="material-symbols-outlined text-4xl mb-2">map</span>
                  <p className="text-sm font-semibold">Select a region to browse styles.</p>
                </div>
              )}
            </div>
          </motion.div>
        )}

        {/* SUBFEATURE 3: CULTURAL SYMBOLISM */}
        {activeTab === 'symbolism' && (
          <motion.div
            key="symbolism"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            className="grid grid-cols-1 md:grid-cols-3 gap-6"
          >
            {symbolismMotifs.map((motif, idx) => (
              <div key={idx} className="bg-white rounded-2xl shadow-xl p-6 border border-gray-100 text-center space-y-4">
                <div className="h-16 w-16 bg-amber-50 rounded-2xl flex items-center justify-center text-4xl mx-auto shadow-sm">
                  {motif.symbol}
                </div>
                <div>
                  <h4 className="font-bold text-gray-800 text-sm">{motif.title}</h4>
                  <p className="text-[10px] text-gray-400 font-black tracking-wider uppercase mt-0.5">cultural motif</p>
                </div>
                <p className="text-xs text-gray-500 leading-relaxed">{motif.desc}</p>
              </div>
            ))}
          </motion.div>
        )}

        {/* SUBFEATURE 4: GRAPH THEORY & MATH */}
        {activeTab === 'math' && (
          <motion.div
            key="math"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            className="bg-white rounded-2xl shadow-xl p-6 border border-gray-100 max-w-2xl mx-auto space-y-6"
          >
            <h2 className="text-2xl font-bold text-gray-800 border-b border-gray-100 pb-3">The Mathematics of Sikku</h2>
            
            <div className="p-4 bg-gray-50 border border-gray-150 rounded-xl space-y-3">
              <h3 className="font-bold text-sm text-gray-800">Eulerian Paths & Fractal Dimensions</h3>
              <p className="text-xs text-gray-500 leading-relaxed font-semibold">
                Sikku Kolam is a highly studied mathematical design where a single continuous chalk line loops cleanly around a dot matrix grid without crossing itself:
              </p>
              
              <div className="text-xs space-y-2 font-mono leading-normal">
                <div className="p-3 bg-white border border-gray-100 rounded-lg">
                  <p className="font-bold text-amber-700">1. Eulerian Graph Closed Cycles:</p>
                  <p className="text-[10px] text-gray-400 mt-1">Lines represent edges and spaces represent vertices, requiring equal in-and-out degrees at every point.</p>
                </div>
                <div className="p-3 bg-white border border-gray-100 rounded-lg">
                  <p className="font-bold text-amber-700">2. L-System String Rewriting Grammars:</p>
                  <p className="text-[10px] text-gray-400 mt-1">Concentric fractal grids duplicate shapes cleanly using automated geometric expansion instructions.</p>
                </div>
              </div>
            </div>
          </motion.div>
        )}

      </AnimatePresence>

    </div>
  );
};

export default KolamHistory;
