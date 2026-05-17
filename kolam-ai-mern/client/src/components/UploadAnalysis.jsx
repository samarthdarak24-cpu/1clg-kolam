import React, { useState, useRef, useCallback } from 'react';
import { runAnalysis } from '../services/api';

const UploadAnalysis = ({ onAnalysisComplete }) => {
  const [dragOver, setDragOver] = useState(false);
  const [preview, setPreview] = useState(null);
  const [file, setFile] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState('');
  const fileInputRef = useRef(null);

  const handleFile = useCallback((f) => {
    if (!f) return;
    const allowed = ['image/jpeg', 'image/png', 'image/webp', 'image/heic'];
    if (!allowed.includes(f.type) && !f.name.match(/\.(jpg|jpeg|png|webp|heic)$/i)) {
      setError('Please upload JPG, PNG, WEBP, or HEIC images only');
      return;
    }
    if (f.size > 10 * 1024 * 1024) {
      setError('File size must be under 10MB');
      return;
    }
    setError('');
    setFile(f);
    const reader = new FileReader();
    reader.onloadend = () => setPreview(reader.result);
    reader.readAsDataURL(f);
  }, []);

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    handleFile(e.dataTransfer.files[0]);
  };

  const handleAnalyze = async () => {
    if (!file) return;
    setIsAnalyzing(true);
    setProgress(0);

    const interval = setInterval(() => {
      setProgress(p => Math.min(p + Math.random() * 15, 90));
    }, 300);

    try {
      const formData = new FormData();
      formData.append('image', file);
      const { data } = await runAnalysis(formData);
      clearInterval(interval);
      setProgress(100);
      setTimeout(() => {
        setIsAnalyzing(false);
        onAnalysisComplete(data);
      }, 500);
    } catch (err) {
      clearInterval(interval);
      setIsAnalyzing(false);
      setError('Analysis failed. Please try again.');
    }
  };

  return (
    <div className="space-y-6">
      {/* Upload Zone */}
      <div
        className={`relative border-2 border-dashed rounded-2xl p-12 flex flex-col items-center justify-center text-center transition-all cursor-pointer ${
          dragOver ? 'border-primary bg-primary/5' : 'border-outline-variant hover:border-primary/50 hover:bg-surface-container'
        }`}
        onDrop={handleDrop}
        onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onClick={() => fileInputRef.current?.click()}
      >
        {preview ? (
          <div className="relative">
            <img src={preview} alt="Preview" className="max-h-64 max-w-full rounded-xl object-contain shadow-lg" />
            <button
              className="absolute -top-3 -right-3 w-8 h-8 bg-error text-on-error rounded-full flex items-center justify-center shadow-md hover:scale-110 transition-transform"
              onClick={(e) => { e.stopPropagation(); setPreview(null); setFile(null); }}
            >
              <span className="material-symbols-outlined text-sm">close</span>
            </button>
          </div>
        ) : (
          <>
            <div className="w-20 h-20 rounded-2xl bg-primary/10 flex items-center justify-center mb-4">
              <span className="material-symbols-outlined text-primary" style={{ fontSize: '40px' }}>add_photo_alternate</span>
            </div>
            <h3 className="font-headline-md text-on-surface mb-2">Drop your kolam image here</h3>
            <p className="font-body-md text-outline mb-4">or click to browse files</p>
            <div className="flex gap-2 flex-wrap justify-center">
              {['JPG', 'PNG', 'WEBP', 'HEIC'].map(f => (
                <span key={f} className="px-3 py-1 bg-surface-container rounded-full font-label-sm text-outline border border-outline-variant">{f}</span>
              ))}
              <span className="px-3 py-1 bg-surface-container rounded-full font-label-sm text-outline border border-outline-variant">Max 10MB</span>
            </div>
          </>
        )}
        <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={e => handleFile(e.target.files[0])} />
      </div>

      {error && (
        <div className="flex items-center gap-2 p-4 bg-error/10 border border-error/20 rounded-xl">
          <span className="material-symbols-outlined text-error">error</span>
          <p className="font-body-md text-error">{error}</p>
        </div>
      )}

      {/* File Info */}
      {file && !isAnalyzing && (
        <div className="glass-panel p-4 rounded-xl flex items-center gap-4">
          <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center">
            <span className="material-symbols-outlined text-primary">image</span>
          </div>
          <div className="flex-1">
            <p className="font-label-md text-on-surface">{file.name}</p>
            <p className="font-label-sm text-outline">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
          </div>
          <span className="material-symbols-outlined text-tertiary">check_circle</span>
        </div>
      )}

      {/* Progress */}
      {isAnalyzing && (
        <div className="glass-panel p-6 rounded-xl space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center">
              <span className="material-symbols-outlined text-primary animate-spin">autorenew</span>
            </div>
            <div>
              <p className="font-label-md text-on-surface">Analyzing Pattern...</p>
              <p className="font-label-sm text-outline">Running neural inference</p>
            </div>
            <span className="ml-auto font-headline-md text-primary">{Math.round(progress)}%</span>
          </div>
          <div className="h-2 bg-surface-container rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-primary to-tertiary rounded-full transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
          <div className="grid grid-cols-3 gap-3">
            {['Preprocessing', 'Detection', 'Classification'].map((step, i) => (
              <div key={step} className={`p-3 rounded-xl text-center ${progress > i * 33 ? 'bg-primary/10' : 'bg-surface-container'}`}>
                <span className={`material-symbols-outlined text-sm ${progress > i * 33 ? 'text-primary' : 'text-outline'}`}>
                  {progress > i * 33 ? 'check_circle' : 'radio_button_unchecked'}
                </span>
                <p className="font-label-sm text-outline mt-1">{step}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Analyze Button */}
      {file && !isAnalyzing && (
        <button
          onClick={handleAnalyze}
          className="w-full py-4 bg-primary text-on-primary font-label-md rounded-xl shadow-lg shadow-primary/20 hover:shadow-primary/30 hover:scale-[1.01] active:scale-95 transition-all flex items-center justify-center gap-2"
        >
          <span className="material-symbols-outlined">auto_graph</span>
          Run AI Analysis
        </button>
      )}
    </div>
  );
};

export default UploadAnalysis;
