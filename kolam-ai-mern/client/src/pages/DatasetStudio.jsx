import React from 'react';
import { motion } from 'framer-motion';
import useKolamStore from '../services/store';
import UploadRequiredBanner from '../components/UploadRequiredBanner';

const DatasetStudio = () => {
  const { currentKolam } = useKolamStore();

  if (!currentKolam) {
    return (
      <div className="p-6 max-w-7xl mx-auto min-h-screen bg-gray-50/50">
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}
          className="mb-8 bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
          <h1 className="text-4xl font-black mb-2 text-blue-600 flex items-center gap-3">
            <span className="material-symbols-outlined text-4xl">dataset</span>
            Intelligent Dataset Studio
          </h1>
          <p className="text-gray-500 font-medium">Self-improving AI training ecosystem and synthetic data augmentation.</p>
        </motion.div>
        <UploadRequiredBanner featureName="Dataset Studio" />
      </div>
    );
  }

  const dataset = currentKolam.dataset || {
    datasetQuality: 'Unknown', annotationConfidence: 0, augmentationVariants: [], isDuplicate: false
  };

  return (
    <div className="p-6 max-w-7xl mx-auto min-h-screen text-gray-800 bg-gray-50/50">
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}
        className="mb-8 bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex justify-between items-center">
        <div>
          <h1 className="text-4xl font-black mb-2 text-blue-600 flex items-center gap-3">
            <span className="material-symbols-outlined text-4xl">dataset</span>
            Intelligent Dataset Studio
          </h1>
          <p className="text-gray-500 font-medium">
            Automated annotation, synthetic augmentation, and dataset quality grading.
          </p>
        </div>
        <div className="px-4 py-2 bg-blue-50 text-blue-700 border border-blue-200 rounded-xl font-bold flex items-center gap-2">
          <span className="material-symbols-outlined">database</span>
          Auto-Ingest Active
        </div>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Synthetic Augmentation Preview */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-2xl shadow-xl p-6 border border-gray-100">
            <h2 className="text-xl font-bold text-gray-800 mb-6 flex items-center gap-2">
              <span className="material-symbols-outlined text-blue-500">collections</span>
              Synthetic Augmentations Generated
            </h2>
            
            <div className="grid grid-cols-3 gap-4">
              {/* Original */}
              <div className="space-y-2">
                <div className="aspect-square bg-gray-100 rounded-xl overflow-hidden border border-gray-200 p-2">
                  <img src={currentKolam.imageUrl} alt="Base" className="w-full h-full object-contain" />
                </div>
                <p className="text-center text-xs font-bold text-gray-500 uppercase">Base Image</p>
              </div>

              {/* Rotated Variant */}
              <div className="space-y-2">
                <div className="aspect-square bg-gray-100 rounded-xl overflow-hidden border border-gray-200 p-2 transform rotate-90">
                  <img src={currentKolam.imageUrl} alt="Base" className="w-full h-full object-contain" />
                </div>
                <p className="text-center text-xs font-bold text-gray-500 uppercase">Rotated (90°)</p>
              </div>

              {/* Inverted Variant */}
              <div className="space-y-2">
                <div className="aspect-square bg-gray-100 rounded-xl overflow-hidden border border-gray-200 p-2 filter invert">
                  <img src={currentKolam.imageUrl} alt="Base" className="w-full h-full object-contain" />
                </div>
                <p className="text-center text-xs font-bold text-gray-500 uppercase">Inverted Mask</p>
              </div>
            </div>
            
            <div className="mt-6 flex justify-between items-center bg-gray-50 p-4 rounded-xl border border-gray-100">
              <span className="text-sm font-medium text-gray-600">Generated {dataset.augmentationVariants.length} variants for training</span>
              <button className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-bold shadow hover:bg-blue-700 transition-colors">
                Push to ML Pipeline
              </button>
            </div>
          </div>
        </div>

        {/* Quality Analytics */}
        <div className="space-y-6">
          <div className="bg-white rounded-2xl shadow-xl p-6 border border-gray-100">
            <h2 className="text-xl font-bold text-gray-800 mb-6">Ingestion Quality</h2>
            
            <div className="space-y-4">
              <div className="flex justify-between items-center p-3 border border-gray-100 rounded-xl bg-gray-50">
                <span className="text-sm font-bold text-gray-600">Image Quality</span>
                <span className={`px-2 py-1 rounded text-xs font-bold uppercase ${dataset.datasetQuality === 'High' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                  {dataset.datasetQuality}
                </span>
              </div>
              
              <div className="flex justify-between items-center p-3 border border-gray-100 rounded-xl bg-gray-50">
                <span className="text-sm font-bold text-gray-600">Duplication Check</span>
                <span className={`px-2 py-1 rounded text-xs font-bold uppercase ${!dataset.isDuplicate ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                  {dataset.isDuplicate ? 'Duplicate' : 'Unique'}
                </span>
              </div>

              <div>
                <div className="flex justify-between text-sm font-bold text-gray-600 mb-1">
                  <span>Auto-Annotation Confidence</span>
                  <span className="text-blue-600">{Math.round(dataset.annotationConfidence * 100)}%</span>
                </div>
                <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                  <div className="h-full bg-blue-500 rounded-full" style={{ width: `${dataset.annotationConfidence * 100}%` }}></div>
                </div>
              </div>
            </div>
          </div>

          {/* Label Studio Mock */}
          <div className="bg-[#1e1e1e] rounded-2xl shadow-xl p-6 text-gray-300 relative overflow-hidden font-mono border border-[#333]">
            <h3 className="text-white font-bold mb-4 flex items-center gap-2">
              <span className="material-symbols-outlined text-blue-400">code</span>
              JSON Annotation Payload
            </h3>
            <pre className="text-[10px] overflow-x-auto text-blue-200">
{JSON.stringify({
  image_id: currentKolam.id || "auto_gen",
  annotations: [
    { label: "Kolam", type: "bbox", coordinates: [0, 0, currentKolam.dimensions?.width, currentKolam.dimensions?.height] },
    { label: currentKolam.category, confidence: dataset.annotationConfidence }
  ],
  metadata: {
    source: "UploadPreprocess",
    quality: dataset.datasetQuality
  }
}, null, 2)}
            </pre>
          </div>
        </div>

      </div>
    </div>
  );
};

export default DatasetStudio;
