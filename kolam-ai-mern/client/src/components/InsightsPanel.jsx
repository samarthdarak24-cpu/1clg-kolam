import React from 'react';

const InsightsPanel = ({ analysisResults }) => {
  const defaultResults = {
    complexityScore: 8.4,
    symmetryRank: 'Cylindrical',
    symmetryDeviation: 0.04,
    neuralFit: 'Optimal',
    matchedPatterns: 1402
  };

  const results = analysisResults || defaultResults;

  const handleExport = (type) => {
    console.log(`Exporting ${type}...`);
    // TODO: Implement export functionality
  };

  return (
    <div className="h-64 border-t border-gray-200 glass-panel shrink-0 grid grid-cols-12 gap-0 overflow-hidden">
      
      {/* Insights Section */}
      <div className="col-span-8 p-6 border-r border-gray-200 flex flex-col">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-primary">insights</span>
            <h3 className="text-2xl font-semibold">Pattern Insights</h3>
          </div>
          <span className="bg-purple-100 text-purple-700 text-xs px-2 py-1 rounded-md font-bold uppercase">
            v2.4 Engine
          </span>
        </div>
        
        <div className="grid grid-cols-3 gap-4 flex-1">
          {/* Complexity Score */}
          <div className="bg-gray-50 rounded-xl p-4 border border-gray-200 flex flex-col justify-between">
            <span className="text-xs text-gray-500 uppercase font-semibold">Complexity Score</span>
            <div className="flex items-end gap-2">
              <span className="text-4xl font-black text-primary">
                {results.complexityScore}
              </span>
              <span className="text-sm text-primary/60 pb-1">/ 10</span>
            </div>
            <div className="w-full bg-gray-200 h-1 rounded-full mt-2 overflow-hidden">
              <div 
                className="bg-primary h-full transition-all duration-500" 
                style={{ width: `${results.complexityScore * 10}%` }}
              ></div>
            </div>
          </div>

          {/* Symmetry Analysis */}
          <div className="bg-gray-50 rounded-xl p-4 border border-gray-200 flex flex-col justify-between">
            <span className="text-xs text-gray-500 uppercase font-semibold">Symmetry Rank</span>
            <div className="flex flex-col">
              <span className="text-2xl font-bold text-gray-800">
                {results.symmetryRank}
              </span>
              <span className="text-xs text-gray-500">
                Deviation: {results.symmetryDeviation}%
              </span>
            </div>
            <div className="flex gap-1 mt-2">
              {[1, 2, 3, 4, 5].map((i) => (
                <div 
                  key={i}
                  className={`h-3 w-3 rounded-sm ${i <= 4 ? 'bg-primary' : 'bg-gray-300'}`}
                ></div>
              ))}
            </div>
          </div>

          {/* Neural Fit */}
          <div className="bg-gray-50 rounded-xl p-4 border border-gray-200 flex flex-col justify-between">
            <span className="text-xs text-gray-500 uppercase font-semibold">Neural Fit</span>
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-green-600">check_circle</span>
              <span className="text-2xl font-bold text-gray-800">
                {results.neuralFit}
              </span>
            </div>
            <p className="text-xs text-gray-500 leading-tight">
              Matched {results.matchedPatterns} reference patterns in Archive.
            </p>
          </div>
        </div>
      </div>

      {/* Export Options Section */}
      <div className="col-span-4 p-6 flex flex-col">
        <div className="flex items-center gap-2 mb-4">
          <span className="material-symbols-outlined text-primary">output</span>
          <h3 className="text-2xl font-semibold">Export</h3>
        </div>
        
        <div className="flex flex-col gap-2 flex-1">
          <button 
            className="w-full p-3 flex items-center justify-between border border-gray-200 rounded-xl hover:bg-gray-50 transition-all group"
            onClick={() => handleExport('pdf')}
          >
            <div className="flex items-center gap-3">
              <span className="material-symbols-outlined p-2 bg-gray-100 rounded-lg text-primary group-hover:bg-primary group-hover:text-white transition-colors">
                description
              </span>
              <div className="text-left">
                <p className="text-sm font-semibold text-gray-800">Analysis Report</p>
                <p className="text-xs text-gray-500">PDF, formatted for documentation</p>
              </div>
            </div>
            <span className="material-symbols-outlined text-gray-400">download</span>
          </button>
          
          <button 
            className="w-full p-3 flex items-center justify-between border border-gray-200 rounded-xl hover:bg-gray-50 transition-all group"
            onClick={() => handleExport('json')}
          >
            <div className="flex items-center gap-3">
              <span className="material-symbols-outlined p-2 bg-gray-100 rounded-lg text-primary group-hover:bg-primary group-hover:text-white transition-colors">
                data_object
              </span>
              <div className="text-left">
                <p className="text-sm font-semibold text-gray-800">Raw Tensor Data</p>
                <p className="text-xs text-gray-500">JSON/CSV metadata structures</p>
              </div>
            </div>
            <span className="material-symbols-outlined text-gray-400">download</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default InsightsPanel;
