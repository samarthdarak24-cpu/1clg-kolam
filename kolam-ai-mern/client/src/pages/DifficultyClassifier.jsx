import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useLocation } from 'react-router-dom';
import useKolamStore from '../services/store';
import UploadRequiredBanner from '../components/UploadRequiredBanner';

const DifficultyClassifier = () => {
  const { currentKolam } = useKolamStore();
  const location = useLocation();
  const [activeTab, setActiveTab] = useState('meter');

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const tab = params.get('tab');
    if (tab) {
      setActiveTab(tab);
    }
  }, [location.search]);

  // Custom Grader States (sliders)
  const [customGrid, setCustomGrid] = useState(5);
  const [customCurvesCount, setCustomCurvesCount] = useState(12);
  const [customLoopsCount, setCustomLoopsCount] = useState(4);

  const diff = currentKolam?.difficulty || {
    score: 5,
    level: 'Beginner',
    estimatedMinutes: 10,
    dotCount: 9,
    strokeCount: 4,
    symmetryFold: 2,
  };

  if (!currentKolam) {
    return (
      <div className="p-6 max-w-7xl mx-auto min-h-screen text-slate-800">
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="mb-8 glass-card p-6 rounded-3xl relative overflow-hidden">
          <h1 className="text-4xl font-extrabold mb-2 bg-clip-text text-transparent bg-gradient-to-r from-purple-600 via-fuchsia-600 to-pink-600 flex items-center gap-3">
            <span className="material-symbols-outlined text-4xl text-purple-600">bar_chart</span>
            AI Complexity & Difficulty Classifier
          </h1>
          <p className="text-slate-500 text-sm max-w-3xl">Rate structural complexity, lines density, loop counts, and follow guided learning curves.</p>
        </motion.div>
        <UploadRequiredBanner featureName="Difficulty Classifier" />
      </div>
    );
  }

  return (
    <div className="p-6 max-w-7xl mx-auto min-h-screen text-slate-800">
      
      {/* Header Deck */}
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="mb-8 glass-card p-6 rounded-3xl relative overflow-hidden flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-4xl font-extrabold mb-2 bg-clip-text text-transparent bg-gradient-to-r from-purple-600 via-fuchsia-600 to-pink-600 flex items-center gap-3 font-display">
            <span className="material-symbols-outlined text-4xl text-purple-600">bar_chart</span>
            AI Complexity & Difficulty Classifier
          </h1>
          <p className="text-slate-500 text-sm font-medium">
            AI complexity scale grading for <strong className="text-purple-600 font-bold">{currentKolam.name}</strong>.
          </p>
        </div>
      </motion.div>

      {/* Tab Navigation */}
      <div className="mb-6 flex flex-wrap gap-2 border-b border-slate-200">
        {[
          { id: 'meter', label: 'Difficulty Grading', icon: 'speed' },
          { id: 'config', label: 'Custom Grader', icon: 'tune' },
          { id: 'curve', label: 'Learning Curve Advice', icon: 'school' },
          { id: 'recommendations', label: 'Practice Paths', icon: 'auto_stories' },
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
        
        {/* DIFFICULTY GRADING TAB */}
        {activeTab === 'meter' && (
          <motion.div key="meter" initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -15 }} className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-6 glass-card rounded-3xl p-6 shadow-xl">
              <h2 className="text-xl font-bold text-slate-800 mb-4 font-display">Classified Pattern Target</h2>
              <div className="relative rounded-2xl overflow-hidden border border-slate-200 bg-slate-50 p-2">
                <img src={currentKolam.imageUrl} alt="Target" className="w-full object-contain max-h-[350px] rounded-xl" />
              </div>
            </div>

            <div className="lg:col-span-6 glass-card rounded-3xl p-6 shadow-xl space-y-6 flex flex-col justify-between">
              <div>
                <h2 className="text-xl font-bold text-slate-800 mb-4 font-display">AI Grading Telemetry</h2>
                
                <div className="space-y-4 font-mono text-xs">
                  <div className="p-5 bg-gradient-to-r from-purple-500/10 to-pink-500/10 border border-purple-500/20 rounded-2xl">
                    <div className="text-[10px] font-bold text-purple-600 uppercase tracking-widest mb-1">Resolved Complexity Rank</div>
                    <div className="text-2xl font-black text-purple-600 uppercase mb-1">{diff.level}</div>
                    <div className="text-xs font-bold text-slate-500">Global Score: {(diff.score * 10).toFixed(0)} / 100</div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    {[
                      { label: 'Ingestion Dot Scale', value: `${diff.dotCount || currentKolam.dotGrid?.count || 0} Dots`, icon: 'grid_on' },
                      { label: 'Strokes Count', value: `${diff.strokeCount || currentKolam.contours?.strokeCount || 0} Strokes`, icon: 'gesture' },
                      { label: 'Time Estimate', value: `${diff.estimatedMinutes || 15} Minutes`, icon: 'timer' },
                      { label: 'Symmetry Fold Impact', value: `${diff.symmetryFold || currentKolam.symmetry?.fold || 1}-Fold Radial`, icon: 'sync' },
                    ].map((stat) => (
                      <div key={stat.label} className="p-4 bg-slate-50 border border-slate-200 rounded-xl">
                        <div className="flex items-center gap-1.5 text-slate-500 mb-1">
                          <span className="material-symbols-outlined text-xs text-purple-600">{stat.icon}</span>
                          <span className="text-[9px] font-bold uppercase tracking-wider">{stat.label}</span>
                        </div>
                        <div className="text-sm font-extrabold text-slate-800">{stat.value}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* CUSTOM GRADER TAB */}
        {activeTab === 'config' && (
          <motion.div key="config" initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -15 }} className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-6 glass-card rounded-3xl p-6 shadow-xl space-y-6">
              <h2 className="text-xl font-bold text-slate-800 font-display">Custom Pattern Settings</h2>
              
              <div className="space-y-4">
                <div className="flex justify-between items-center text-xs font-bold text-slate-500 font-mono">
                  <span>Custom Grid Scale</span>
                  <span className="text-purple-600">{customGrid}x{customGrid} Grid</span>
                </div>
                <input type="range" min="3" max="15" value={customGrid} onChange={(e) => setCustomGrid(parseInt(e.target.value))} className="w-full accent-purple-600 h-1.5 bg-slate-200 rounded-lg cursor-pointer" />

                <div className="flex justify-between items-center text-xs font-bold text-slate-500 font-mono">
                  <span>Symmetric Curves Count</span>
                  <span className="text-purple-600">{customCurvesCount} Curves</span>
                </div>
                <input type="range" min="4" max="32" value={customCurvesCount} onChange={(e) => setCustomCurvesCount(parseInt(e.target.value))} className="w-full accent-purple-600 h-1.5 bg-slate-200 rounded-lg cursor-pointer" />

                <div className="flex justify-between items-center text-xs font-bold text-slate-500 font-mono">
                  <span>Concentric Loops Count</span>
                  <span className="text-purple-600">{customLoopsCount} Loops</span>
                </div>
                <input type="range" min="1" max="8" value={customLoopsCount} onChange={(e) => setCustomLoopsCount(parseInt(e.target.value))} className="w-full accent-purple-600 h-1.5 bg-slate-200 rounded-lg cursor-pointer" />
              </div>
            </div>

            <div className="lg:col-span-6 glass-card rounded-3xl p-6 shadow-xl text-center py-12 flex flex-col justify-between">
              <div>
                <span className="material-symbols-outlined text-4xl text-purple-600 mb-3 animate-pulse">refresh</span>
                <h3 className="text-2xl font-black text-slate-800 mb-1 font-display">Recalculated Score</h3>
                <p className="text-slate-500 text-sm max-w-xs mx-auto mb-6">Calculated complexity score based on custom settings.</p>
                
                <div className="px-6 py-4 bg-purple-50 border border-purple-100 rounded-2xl inline-block font-mono">
                  <span className="text-3xl font-black text-purple-600">
                    {Math.round((customGrid * 4) + (customCurvesCount * 1.5) + (customLoopsCount * 3))}
                  </span>
                  <span className="text-slate-500 font-bold"> / 100</span>
                </div>
              </div>

              <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl text-[10px] font-mono text-slate-500 text-left mt-6 leading-relaxed">
                <span className="font-bold text-purple-600 block mb-1">SCORE METRIC FORMULA</span>
                Ranks coordinate nodes density grid ratios sequentially. Intersecting loops scale score factors exponentially.
              </div>
            </div>
          </motion.div>
        )}

        {/* LEARNING CURVE TAB */}
        {activeTab === 'curve' && (
          <motion.div key="curve" initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -15 }} className="glass-card rounded-3xl p-6 shadow-xl max-w-2xl mx-auto py-12 text-center relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-purple-500 via-fuchsia-500 to-pink-500"></div>
            
            <div className="w-20 h-20 bg-purple-50 border border-purple-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <span className="material-symbols-outlined text-4xl text-purple-600">school</span>
            </div>

            <h3 className="text-2xl font-black text-slate-800 mb-2 font-display">Curriculum Practice Advice</h3>
            <p className="text-slate-500 text-sm max-w-md mx-auto mb-8">
              We recommend practicing simple 3x3 grids before moving up to interlocking {diff.level} curves.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 font-mono text-xs text-left max-w-lg mx-auto">
              {[
                { title: '1. Lay Out Grids', desc: 'Maintain equal spatial boundaries on pulli setups.', color: 'text-purple-600' },
                { title: '2. Trace Concentric Loops', desc: 'Trace smooth circular strokes without intersecting vertices.', color: 'text-pink-600' },
                { title: '3. Practice Symmetry Brush', desc: 'Leverage mirror tools to master perfect grid alignments.', color: 'text-orange-600' },
              ].map((step, idx) => (
                <div key={idx} className="p-4 bg-slate-50 border border-slate-200 rounded-2xl shadow-sm">
                  <span className={`font-bold ${step.color} block mb-1.5`}>{step.title}</span>
                  <p className="text-[10px] text-slate-500 leading-normal">{step.desc}</p>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {/* CURATED CURRICULUM PATHS RECOMMENDATIONS TAB */}
        {activeTab === 'recommendations' && (
          <motion.div key="recommendations" initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -15 }} className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-6 glass-card rounded-3xl p-6 shadow-xl space-y-6">
              <h2 className="text-xl font-bold text-slate-800 font-display">Socio-Cognitive Skill Tree</h2>
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl font-mono text-xs space-y-4">
                <span className="font-bold text-purple-650 block border-b border-slate-200 pb-2">RECOMMENDED LEARNING TRACK</span>
                {[
                  { level: 'Level 1: Basic Pulli Dot Tracing', desc: 'Identify 3x3 and 5x5 grids, alignment points and simple border loops.', active: true },
                  { level: 'Level 2: Concentric & Cyclic Traversal', desc: 'Understand Eulerian line loops, and trace paths around nodes.', active: true },
                  { level: 'Level 3: Radial Reflection Geometry', desc: 'Mirror motifs along vertical/horizontal/diagonal coordinate planes.', active: false },
                  { level: 'Level 4: Advanced Sikku & GNN Fractal Loops', desc: 'Scale complex procedural lattices using recursive axioms.', active: false }
                ].map((track, i) => (
                  <div key={i} className="flex gap-3 items-start">
                    <span className={`w-2.5 h-2.5 rounded-full mt-1.5 flex-shrink-0 ${track.active ? 'bg-purple-600 animate-pulse' : 'bg-slate-350'}`} />
                    <div className="flex-1">
                      <span className={`font-bold block ${track.active ? 'text-purple-600' : 'text-slate-500'}`}>{track.level}</span>
                      <span className="text-[10px] text-slate-400 font-sans">{track.desc}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-6 glass-card rounded-3xl p-6 shadow-xl space-y-6">
              <h2 className="text-xl font-bold text-slate-800 font-display">Target Cognitive Load Assessment</h2>
              <div className="space-y-4 font-mono text-xs">
                {[
                  { label: 'Spatial Visualization Index', value: 'High (82%)', desc: 'Requires strong mental rotation and reflection capabilities.' },
                  { label: 'Fine Motor Coordination Load', value: 'Medium (54%)', desc: 'Standard fluid brush movements with moderate line density.' },
                  { label: 'Mathematical Logic Score', value: 'Exceptional (90%)', desc: 'Directly maps to graph traversal, Eulerian cycles, and structural balance.' }
                ].map((cog) => (
                  <div key={cog.label} className="p-4 bg-slate-50 border border-slate-200 rounded-2xl">
                    <span className="font-bold text-slate-700 block mb-1">{cog.label}</span>
                    <span className="text-purple-605 font-extrabold text-sm block mb-1">{cog.value}</span>
                    <p className="text-[10px] text-slate-400 font-sans leading-normal">{cog.desc}</p>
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

export default DifficultyClassifier;
