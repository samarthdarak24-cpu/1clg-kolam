import React from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import useKolamStore from '../services/store';

const ResearchHub = () => {
  const navigate = useNavigate();
  const { currentKolam } = useKolamStore();

  const researchModules = [
    { icon: 'travel_explore', label: 'Cultural Authenticity', path: '/culture', desc: 'Regional mapping & heritage' },
    { icon: 'psychology', label: 'Explainable AI', path: '/xai', desc: 'GradCAM & confidence logic' },
    { icon: 'route', label: 'Euler Optimization', path: '/euler-analytics', desc: 'Graph traversal & efficiency' },
    { icon: 'device_hub', label: 'GNN Intelligence', path: '/gnn', desc: 'Graph Neural Network embeddings' },
    { icon: 'healing', label: 'AI Restoration', path: '/restoration', desc: 'Inpaint & topological repair' },
    { icon: 'account_tree', label: 'Shape Grammar', path: '/procedural', desc: 'L-Systems & recursive growth' },
    { icon: 'search', label: 'Vector Search', path: '/search', desc: 'FAISS database matching' },
    { icon: 'tune', label: 'Creativity Control', path: '/creativity', desc: 'Diffusion weights & strictness' },
    { icon: 'dataset', label: 'Dataset Studio', path: '/dataset', desc: 'Auto-annotation & grading' },
    { icon: 'group', label: 'Multiplayer Studio', path: '/multiplayer', desc: 'CRDT live collaboration' },
  ];

  return (
    <div className="p-6 max-w-7xl mx-auto min-h-screen text-gray-800 bg-gray-50/50">
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}
        className="mb-8 bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex justify-between items-center">
        <div>
          <h1 className="text-4xl font-black mb-2 text-indigo-600 flex items-center gap-3">
            <span className="material-symbols-outlined text-4xl">biotech</span>
            Advanced Research Hub
          </h1>
          <p className="text-gray-500 font-medium">
            Access the computational heritage and deep learning intelligence suite.
          </p>
        </div>
        {!currentKolam && (
          <button onClick={() => navigate('/upload')} className="px-4 py-2 bg-indigo-50 text-indigo-600 font-bold rounded-lg border border-indigo-200">
            Upload Image to Analyze
          </button>
        )}
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {researchModules.map((mod, idx) => (
          <motion.button
            key={idx}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.05 }}
            onClick={() => navigate(mod.path)}
            className="flex flex-col items-start p-6 bg-white hover:bg-indigo-50 border border-gray-100 hover:border-indigo-200 rounded-2xl transition-all shadow-sm hover:shadow-md text-left group"
          >
            <div className="w-12 h-12 rounded-xl bg-indigo-100 text-indigo-600 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
              <span className="material-symbols-outlined text-2xl">{mod.icon}</span>
            </div>
            <h3 className="font-bold text-gray-800 text-lg mb-1 group-hover:text-indigo-700">{mod.label}</h3>
            <p className="text-sm text-gray-500 line-clamp-2">{mod.desc}</p>
          </motion.button>
        ))}
      </div>
    </div>
  );
};

export default ResearchHub;
