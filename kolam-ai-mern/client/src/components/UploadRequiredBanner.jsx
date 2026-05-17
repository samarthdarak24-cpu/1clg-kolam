import React from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';

/**
 * UploadRequiredBanner
 * =====================
 * Shown inside any workspace page when no image has been uploaded yet.
 * Directs the user to the single global Upload page at /upload.
 */
const UploadRequiredBanner = ({ featureName = 'this workspace' }) => {
  const navigate = useNavigate();

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-2xl mx-auto mt-16 p-8 bg-white rounded-2xl shadow-xl border border-gray-100 text-center"
    >
      {/* Icon */}
      <div className="w-20 h-20 mx-auto mb-6 bg-gradient-to-br from-indigo-100 to-purple-100 rounded-2xl flex items-center justify-center">
        <span className="material-symbols-outlined text-4xl text-indigo-600">cloud_upload</span>
      </div>

      {/* Title */}
      <h2 className="text-2xl font-black text-gray-800 mb-3">
        No Image Uploaded Yet
      </h2>

      {/* Description */}
      <p className="text-gray-500 font-medium leading-relaxed mb-6 max-w-md mx-auto">
        <strong>{featureName}</strong> requires an uploaded kolam image to display results.
        Upload once on the main Upload page and <em>every workspace</em> will automatically populate.
      </p>

      {/* CTA Button */}
      <button
        onClick={() => navigate('/upload')}
        className="px-8 py-3.5 bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-bold rounded-xl shadow-lg hover:shadow-xl hover:scale-[1.02] transition-all flex items-center gap-2 mx-auto outline-none"
      >
        <span className="material-symbols-outlined text-lg">upload_file</span>
        Go to Upload Page
      </button>

      {/* Info badge */}
      <div className="mt-6 px-4 py-2 bg-amber-50 border border-amber-200 rounded-xl inline-flex items-center gap-2 text-amber-700 text-xs font-bold">
        <span className="material-symbols-outlined text-sm">info</span>
        Single-upload architecture — one image drives all 15 features
      </div>
    </motion.div>
  );
};

export default UploadRequiredBanner;
