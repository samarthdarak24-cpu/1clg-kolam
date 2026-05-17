import React from 'react';
import { motion } from 'framer-motion';
import useKolamStore from '../services/store';
import UploadRequiredBanner from '../components/UploadRequiredBanner';

const VectorSearch = () => {
  const { currentKolam } = useKolamStore();

  if (!currentKolam) {
    return (
      <div className="p-6 max-w-7xl mx-auto min-h-screen bg-gray-50/50">
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}
          className="mb-8 bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
          <h1 className="text-4xl font-black mb-2 text-indigo-600 flex items-center gap-3">
            <span className="material-symbols-outlined text-4xl">travel_explore</span>
            Vector Embedding Search Engine
          </h1>
          <p className="text-gray-500 font-medium">FAISS similarity search across the cultural heritage database.</p>
        </motion.div>
        <UploadRequiredBanner featureName="Vector Search" />
      </div>
    );
  }

  const search = currentKolam.search || {
    nearestPatterns: [], embeddingClusters: 0, searchLatencyMs: 0
  };

  return (
    <div className="p-6 max-w-7xl mx-auto min-h-screen text-gray-800 bg-gray-50/50">
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}
        className="mb-8 bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex justify-between items-end">
        <div>
          <h1 className="text-4xl font-black mb-2 text-indigo-600 flex items-center gap-3">
            <span className="material-symbols-outlined text-4xl">travel_explore</span>
            Vector Search Engine
          </h1>
          <p className="text-gray-500 font-medium">
            Structural similarity matching via high-dimensional FAISS embeddings.
          </p>
        </div>
        <div className="text-right">
          <p className="text-xs font-bold text-gray-400 uppercase">Search Latency</p>
          <p className="text-2xl font-mono font-black text-indigo-600">{search.searchLatencyMs}ms</p>
        </div>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Source Embed */}
        <div className="lg:col-span-1 bg-white rounded-2xl shadow-xl p-6 border border-indigo-100">
          <h2 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
            <span className="material-symbols-outlined text-indigo-500">my_location</span>
            Source Query
          </h2>
          <div className="rounded-xl overflow-hidden border border-gray-100 bg-gray-50 p-4 flex flex-col items-center">
            <img src={currentKolam.imageUrl} alt="Query" className="w-48 h-48 object-contain mix-blend-multiply mb-4" />
            <div className="w-full space-y-2">
              <div className="flex justify-between text-xs font-bold text-gray-500">
                <span>Category</span>
                <span className="text-gray-800">{currentKolam.category}</span>
              </div>
              <div className="flex justify-between text-xs font-bold text-gray-500">
                <span>Database Clusters Searched</span>
                <span className="text-gray-800">{search.embeddingClusters} clusters</span>
              </div>
            </div>
          </div>
        </div>

        {/* Similar Results */}
        <div className="lg:col-span-2 bg-white rounded-2xl shadow-xl p-6 border border-gray-100">
          <h2 className="text-xl font-bold text-gray-800 mb-6 flex items-center gap-2">
            <span className="material-symbols-outlined text-indigo-500">hub</span>
            Nearest Neighbors (Top 3)
          </h2>
          
          <div className="space-y-4">
            {search.nearestPatterns.length > 0 ? search.nearestPatterns.map((pattern, idx) => (
              <div key={idx} className="flex items-center gap-4 p-4 rounded-xl border border-gray-100 hover:border-indigo-200 hover:bg-indigo-50/30 transition-colors">
                <div className="w-16 h-16 bg-gray-100 rounded-lg flex items-center justify-center flex-shrink-0 relative overflow-hidden">
                   {/* In a real app, this would be the matched image thumbnail. We use a placeholder based on processed image. */}
                   <img src={currentKolam.processedImageUrl} className="w-full h-full object-cover opacity-30 blur-[1px]" alt="Match" />
                   <span className="absolute text-xl text-gray-400 font-black">#{idx + 1}</span>
                </div>
                
                <div className="flex-1">
                  <h3 className="font-bold text-gray-800 text-lg">{pattern.name}</h3>
                  <p className="text-sm font-mono text-gray-500">ID: {pattern.id}</p>
                </div>

                <div className="text-right">
                  <div className="text-xs font-bold text-indigo-400 uppercase mb-1">Similarity</div>
                  <div className="text-2xl font-black text-indigo-600">{(pattern.similarity * 100).toFixed(1)}%</div>
                </div>
              </div>
            )) : (
              <div className="p-8 text-center text-gray-400 font-medium bg-gray-50 rounded-xl border border-dashed border-gray-200">
                No similar patterns found in database.
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
};

export default VectorSearch;
