import React from 'react';
import { motion } from 'framer-motion';
import useKolamStore from '../services/store';
import UploadRequiredBanner from '../components/UploadRequiredBanner';

const CulturalAuthenticity = () => {
  const { currentKolam } = useKolamStore();

  if (!currentKolam) {
    return (
      <div className="p-6 max-w-7xl mx-auto min-h-screen bg-gray-50/50">
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}
          className="mb-8 bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
          <h1 className="text-4xl font-black mb-2 text-rose-600 flex items-center gap-3">
            <span className="material-symbols-outlined text-4xl">travel_explore</span>
            Cultural Authenticity AI
          </h1>
          <p className="text-gray-500 font-medium">Detect regional origins, festival significance, and symbolic meaning of kolams.</p>
        </motion.div>
        <UploadRequiredBanner featureName="Cultural Authenticity" />
      </div>
    );
  }

  const culture = currentKolam.culturalData || {
    region: 'Unknown', traditionType: 'Generic', festivalAssociation: 'None', symbolicMeaning: 'N/A', culturalConfidence: 0.0, tags: []
  };

  return (
    <div className="p-6 max-w-7xl mx-auto min-h-screen text-gray-800 bg-gray-50/50">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}
        className="mb-8 bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex justify-between items-center">
        <div>
          <h1 className="text-4xl font-black mb-2 text-rose-600 flex items-center gap-3">
            <span className="material-symbols-outlined text-4xl">travel_explore</span>
            Cultural Authenticity AI
          </h1>
          <p className="text-gray-500 font-medium">
            Structural analysis mapping to regional heritage.
          </p>
        </div>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Col: Image */}
        <div className="lg:col-span-5">
          <div className="bg-white rounded-2xl shadow-xl p-6 border border-gray-100">
            <h2 className="text-xl font-bold text-gray-800 mb-4">Target Pattern</h2>
            <div className="relative rounded-2xl overflow-hidden border border-gray-100">
              <img src={currentKolam.imageUrl} alt="Pattern" className="w-full object-contain max-h-[400px] bg-gray-50" />
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              {culture.tags.map((tag, i) => (
                <span key={i} className="px-3 py-1 bg-rose-50 text-rose-600 border border-rose-100 rounded-full text-xs font-bold uppercase">
                  {tag}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Right Col: Cultural Mapping */}
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-white rounded-2xl shadow-xl p-6 border border-gray-100">
            <h2 className="text-xl font-bold text-gray-800 mb-6 flex items-center gap-2">
              <span className="material-symbols-outlined text-rose-500">public</span>
              Heritage Classification
            </h2>

            <div className="space-y-4">
              <div className="p-4 bg-gray-50 rounded-xl border border-gray-100 flex items-start gap-4">
                <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center shadow-sm flex-shrink-0">
                  <span className="material-symbols-outlined text-rose-500">map</span>
                </div>
                <div>
                  <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-1">Geographic Region</h3>
                  <p className="text-2xl font-black text-gray-800">{culture.region}</p>
                </div>
              </div>

              <div className="p-4 bg-gray-50 rounded-xl border border-gray-100 flex items-start gap-4">
                <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center shadow-sm flex-shrink-0">
                  <span className="material-symbols-outlined text-orange-500">festival</span>
                </div>
                <div>
                  <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-1">Tradition / Festival</h3>
                  <p className="text-2xl font-black text-gray-800">{culture.traditionType}</p>
                </div>
              </div>

              <div className="p-4 bg-gray-50 rounded-xl border border-gray-100 flex items-start gap-4">
                <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center shadow-sm flex-shrink-0">
                  <span className="material-symbols-outlined text-purple-500">auto_stories</span>
                </div>
                <div>
                  <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-1">Symbolic Meaning</h3>
                  <p className="text-lg font-medium text-gray-700">{culture.symbolicMeaning}</p>
                </div>
              </div>
            </div>

            <div className="mt-6 pt-6 border-t border-gray-100 flex items-center justify-between">
              <span className="text-sm font-bold text-gray-500 uppercase">AI Confidence</span>
              <div className="flex items-center gap-3">
                <div className="w-48 h-2 bg-gray-100 rounded-full overflow-hidden">
                  <div className="h-full bg-rose-500 rounded-full" style={{ width: `${culture.culturalConfidence * 100}%` }}></div>
                </div>
                <span className="font-bold text-rose-600">{Math.round(culture.culturalConfidence * 100)}%</span>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default CulturalAuthenticity;
