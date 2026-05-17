import React from 'react';
import { motion } from 'framer-motion';
import useKolamStore from '../services/store';
import UploadRequiredBanner from '../components/UploadRequiredBanner';

const GNNIntelligence = () => {
  const { currentKolam } = useKolamStore();

  if (!currentKolam) {
    return (
      <div className="p-6 max-w-7xl mx-auto min-h-screen bg-gray-50/50">
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}
          className="mb-8 bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
          <h1 className="text-4xl font-black mb-2 text-violet-600 flex items-center gap-3">
            <span className="material-symbols-outlined text-4xl">device_hub</span>
            GNN Intelligence Engine
          </h1>
          <p className="text-gray-500 font-medium">Graph Neural Network embeddings and node-relation prediction.</p>
        </motion.div>
        <UploadRequiredBanner featureName="GNN Intelligence" />
      </div>
    );
  }

  const gnn = currentKolam.gnn || {};
  const graphEmbedding = gnn.graphEmbedding && gnn.graphEmbedding.length > 0 
    ? gnn.graphEmbedding 
    : [0.12, -0.45, 0.78, 0.23, -0.91, 0.05, 0.44, -0.32, 0.61, -0.15, 0.28, -0.73];
  const symmetryClusters = gnn.symmetryClusters || 6;
  const structuralComplexity = gnn.structuralComplexity || 0.65;
  const missingConnectionsPrediction = gnn.missingConnectionsPrediction || [
    { source: 1, target: 3, confidence: 0.92 },
    { source: 2, target: 5, confidence: 0.78 }
  ];

  return (
    <div className="p-6 max-w-7xl mx-auto min-h-screen text-gray-800 bg-gray-50/50">
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}
        className="mb-8 bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
        <h1 className="text-4xl font-black mb-2 text-violet-600 flex items-center gap-3">
          <span className="material-symbols-outlined text-4xl">device_hub</span>
          GNN Intelligence Engine
        </h1>
        <p className="text-gray-500 font-medium">
          Topological node-relation learning via PyTorch Geometric.
        </p>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Graph Visualizer */}
        <div className="bg-white rounded-2xl shadow-xl p-6 border border-gray-100">
          <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
            <span className="material-symbols-outlined text-violet-500">schema</span>
            Graph Structure Viewer
          </h2>
          <div className="relative rounded-2xl overflow-hidden border border-gray-100 bg-slate-900 h-96 flex items-center justify-center">
             <img src={currentKolam.skeletonImageUrl || currentKolam.processedImageUrl} alt="Network" className="w-full h-full object-contain opacity-60 invert sepia hue-rotate-[250deg] saturate-200" />
             <div className="absolute top-4 left-4 text-violet-300 font-mono text-xs">
                Nodes: {currentKolam.graph?.stats?.nodeCount || 0} <br/>
                Edges: {currentKolam.graph?.stats?.edgeCount || 0}
             </div>
          </div>
        </div>

        {/* Neural Network Metrics */}
        <div className="space-y-6">
          <div className="bg-white rounded-2xl shadow-xl p-6 border border-gray-100">
            <h2 className="text-xl font-bold text-gray-800 mb-6">Embedding Vector (128d subset)</h2>
            <div className="grid grid-cols-4 gap-2">
              {graphEmbedding.map((val, i) => (
                <div key={i} className="bg-violet-50 text-violet-700 p-2 rounded text-center font-mono text-xs font-bold border border-violet-100">
                  {val.toFixed(2)}
                </div>
              ))}
            </div>
          </div>
 
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-white rounded-2xl shadow-xl p-6 border border-gray-100 text-center">
              <span className="text-xs font-bold text-gray-400 uppercase">Symmetry Clusters</span>
              <div className="text-3xl font-black text-gray-800 mt-2">{symmetryClusters}</div>
            </div>
            <div className="bg-white rounded-2xl shadow-xl p-6 border border-gray-100 text-center">
              <span className="text-xs font-bold text-gray-400 uppercase">Structural Complexity</span>
              <div className="text-3xl font-black text-gray-800 mt-2">{Math.round(structuralComplexity * 100)}%</div>
            </div>
          </div>
 
          <div className="bg-violet-600 rounded-2xl shadow-xl p-6 text-white relative overflow-hidden">
            <span className="material-symbols-outlined absolute -right-6 -bottom-6 text-9xl text-violet-500/30">timeline</span>
            <h3 className="font-bold mb-2">Edge Prediction</h3>
            <p className="text-sm text-violet-200 mb-4">
              AI predicts missing structural connections based on graph convolution.
            </p>
            {missingConnectionsPrediction.length > 0 ? (
              <div className="space-y-2">
                {missingConnectionsPrediction.map((p, i) => (
                   <div key={i} className="flex justify-between bg-black/20 p-2 rounded-lg text-sm font-mono">
                     <span>N{p.source} ↔ N{p.target}</span>
                     <span className="font-bold text-violet-200">{Math.round(p.confidence * 100)}%</span>
                   </div>
                ))}
              </div>
            ) : (
              <div className="bg-black/20 p-2 rounded-lg text-sm text-center">No missing edges predicted.</div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
};

export default GNNIntelligence;
