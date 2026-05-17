import React from 'react';
import { motion } from 'framer-motion';
import useKolamStore from '../services/store';
import UploadRequiredBanner from '../components/UploadRequiredBanner';

const ExplainableAI = () => {
  const { currentKolam } = useKolamStore();

  if (!currentKolam) {
    return (
      <div className="p-6 max-w-7xl mx-auto min-h-screen bg-gray-50/50">
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}
          className="mb-8 bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
          <h1 className="text-4xl font-black mb-2 text-cyan-600 flex items-center gap-3">
            <span className="material-symbols-outlined text-4xl">psychology</span>
            Explainable AI (XAI)
          </h1>
          <p className="text-gray-500 font-medium">Understand why the AI made its mathematical and structural decisions.</p>
        </motion.div>
        <UploadRequiredBanner featureName="Explainable AI" />
      </div>
    );
  }

  const xai = currentKolam.xai || {
    heatmapUrl: currentKolam.processedImageUrl,
    attentionAreas: ['Unknown'],
    reasoning: ['No detailed reasoning available for this pattern.'],
    confidenceBreakdown: { structure: 0, symmetry: 0, strokeContinuity: 0 }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto min-h-screen text-gray-800 bg-gray-50/50">
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}
        className="mb-8 bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
        <h1 className="text-4xl font-black mb-2 text-cyan-600 flex items-center gap-3">
          <span className="material-symbols-outlined text-4xl">psychology</span>
          Explainable AI (XAI)
        </h1>
        <p className="text-gray-500 font-medium">
          Decision transparency via GradCAM heatmaps and parameter breakdowns.
        </p>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Heatmap Viewer */}
        <div className="bg-white rounded-2xl shadow-xl p-6 border border-gray-100">
          <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
            <span className="material-symbols-outlined text-cyan-500">visibility</span>
            Attention Heatmap
          </h2>
          <div className="relative rounded-2xl overflow-hidden border border-gray-100 bg-black">
            <img src={currentKolam.imageUrl} alt="Base" className="w-full object-contain max-h-[400px] opacity-40" />
            <img src={xai.heatmapUrl} alt="Heatmap" className="absolute inset-0 w-full h-full object-cover mix-blend-screen opacity-70" />
          </div>
          <div className="mt-4 p-4 bg-cyan-50 rounded-xl">
            <h3 className="text-sm font-bold text-cyan-800 uppercase tracking-wider mb-2">High Attention Areas</h3>
            <div className="flex flex-wrap gap-2">
              {xai.attentionAreas.map((area, i) => (
                <span key={i} className="px-3 py-1 bg-white border border-cyan-200 text-cyan-700 rounded-lg text-sm font-bold">
                  {area}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Reasoning logic */}
        <div className="space-y-6">
          <div className="bg-white rounded-2xl shadow-xl p-6 border border-gray-100">
            <h2 className="text-xl font-bold text-gray-800 mb-6 flex items-center gap-2">
              <span className="material-symbols-outlined text-cyan-500">plumbob</span>
              Decision Reasoning
            </h2>
            
            <div className="space-y-4">
              {xai.reasoning.map((r, i) => (
                <div key={i} className="flex items-start gap-3 p-4 bg-gray-50 rounded-xl border border-gray-100">
                  <div className="w-8 h-8 rounded-full bg-cyan-100 text-cyan-600 font-bold flex items-center justify-center flex-shrink-0">
                    {i + 1}
                  </div>
                  <p className="text-gray-700 font-medium pt-1">{r}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-xl p-6 border border-gray-100">
            <h2 className="text-xl font-bold text-gray-800 mb-6">Confidence Breakdown</h2>
            <div className="space-y-4">
              {Object.entries(xai.confidenceBreakdown).map(([key, value]) => (
                <div key={key}>
                  <div className="flex justify-between text-sm font-bold text-gray-600 mb-1 capitalize">
                    <span>{key.replace(/([A-Z])/g, ' $1')}</span>
                    <span>{value.toFixed(1)}%</span>
                  </div>
                  <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div className="h-full bg-cyan-500 rounded-full" style={{ width: `${value}%` }}></div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default ExplainableAI;
