import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useLocation } from 'react-router-dom';
import useKolamStore from '../services/store';
import UploadRequiredBanner from '../components/UploadRequiredBanner';

const GridAnalysis = () => {
  const { currentKolam } = useKolamStore();
  const location = useLocation();
  const [activeTab, setActiveTab] = useState('detect');

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const tab = params.get('tab');
    if (tab) {
      setActiveTab(tab);
    }
  }, [location.search]);
  
  // Interactive nodes configuration states
  const [disabledNodes, setDisabledNodes] = useState([]);
  const graphCanvasRef = useRef(null);

  // Read data from the Universal Object using Zustand selectors (with fallback values)
  const graph = currentKolam?.graph || { nodes: [], edges: [], euler: {}, cycles: [], stats: {} };
  const dotGrid = currentKolam?.dotGrid || { rows: 5, cols: 5, count: 25, spacing: 35, dots: [], gridLabel: '5x5 Grid' };

  // Calculate coordinates mapping for display
  const detectedDots = dotGrid.dots || [];
  
  const toggleNode = (nodeId) => {
    if (disabledNodes.includes(nodeId)) {
      setDisabledNodes(prev => prev.filter(n => n !== nodeId));
    } else {
      setDisabledNodes(prev => [...prev, nodeId]);
    }
  };

  // Render connectivity graph dynamically on canvas using real pipeline coordinates
  useEffect(() => {
    if (activeTab !== 'graph') return;
    const canvas = graphCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    // Redraw graph using pipeline coordinates
    const redrawGraph = () => {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      const pipelineNodes = graph.nodes || [];
      const pipelineEdges = graph.edges || [];

      if (pipelineNodes.length === 0) {
        // Render simple fallback visual grid
        ctx.fillStyle = '#64748b';
        ctx.font = '12px monospace';
        ctx.fillText('No topological graph nodes extracted.', 20, 20);
        return;
      }

      // Find boundaries of nodes to scale and center them on canvas
      const xs = pipelineNodes.map(n => n.x);
      const ys = pipelineNodes.map(n => n.y);
      const minX = Math.min(...xs), maxX = Math.max(...xs);
      const minY = Math.min(...ys), maxY = Math.max(...ys);
      const spanX = maxX - minX || 1, spanY = maxY - minY || 1;

      const padding = 40;
      const scaleX = (canvas.width - padding * 2) / spanX;
      const scaleY = (canvas.height - padding * 2) / spanY;
      const scale = Math.min(scaleX, scaleY);

      const offsetX = (canvas.width - spanX * scale) / 2 - minX * scale;
      const offsetY = (canvas.height - spanY * scale) / 2 - minY * scale;

      const mapCoords = (n) => ({
        x: n.x * scale + offsetX,
        y: n.y * scale + offsetY,
        id: n.id,
      });

      const activeMappedNodes = pipelineNodes
        .filter(n => !disabledNodes.includes(n.id))
        .map(mapCoords);

      const activeIds = activeMappedNodes.map(n => n.id);

      // Draw Edges
      ctx.strokeStyle = 'rgba(124, 58, 237, 0.4)';
      ctx.lineWidth = 2;
      pipelineEdges.forEach((edge) => {
        if (activeIds.includes(edge.source) && activeIds.includes(edge.target)) {
          const sNode = activeMappedNodes.find(n => n.id === edge.source);
          const tNode = activeMappedNodes.find(n => n.id === edge.target);
          if (sNode && tNode) {
            ctx.beginPath();
            ctx.moveTo(sNode.x, sNode.y);
            ctx.lineTo(tNode.x, tNode.y);
            ctx.stroke();
          }
        }
      });

      // Draw Nodes
      activeMappedNodes.forEach((node) => {
        // Outer glow
        ctx.fillStyle = 'rgba(124, 58, 237, 0.2)';
        ctx.beginPath();
        ctx.arc(node.x, node.y, 8, 0, Math.PI * 2);
        ctx.fill();

        // Inner solid node
        ctx.fillStyle = '#7c3aed';
        ctx.beginPath();
        ctx.arc(node.x, node.y, 4, 0, Math.PI * 2);
        ctx.fill();

        // Label nodes
        ctx.fillStyle = '#475569';
        ctx.font = '8px monospace';
        ctx.fillText(node.id.toString(), node.x + 8, node.y - 4);
      });
    };

    redrawGraph();
  }, [graph, disabledNodes, activeTab]);

  if (!currentKolam) {
    return (
      <div className="p-6 max-w-7xl mx-auto min-h-screen text-slate-800">
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="mb-8 glass-card p-6 rounded-3xl relative overflow-hidden">
          <h1 className="text-4xl font-extrabold mb-2 bg-clip-text text-transparent bg-gradient-to-r from-purple-600 via-fuchsia-600 to-pink-600 flex items-center gap-3">
            <span className="material-symbols-outlined text-4xl text-purple-600">grid_on</span>
            Grid Topology & Dot Analysis
          </h1>
          <p className="text-slate-500 text-sm max-w-3xl">Extract matrix coordinates, toggle snap markers, analyze connectivity, and solve Eulerian paths.</p>
        </motion.div>
        <UploadRequiredBanner featureName="Grid Analysis" />
      </div>
    );
  }

  return (
    <div className="p-6 max-w-7xl mx-auto min-h-screen text-slate-800">
      
      {/* Header Deck */}
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="mb-8 glass-card p-6 rounded-3xl relative overflow-hidden flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-4xl font-extrabold mb-2 bg-clip-text text-transparent bg-gradient-to-r from-purple-600 via-fuchsia-600 to-pink-600 flex items-center gap-3 font-display">
            <span className="material-symbols-outlined text-4xl text-purple-600 animate-pulse">grid_on</span>
            Grid Topology & Dot Analysis
          </h1>
          <p className="text-slate-500 text-sm font-medium">
            Analyze mathematical pulli grid parameters for <strong className="text-purple-600 font-bold">{currentKolam.name}</strong>.
          </p>
        </div>
      </motion.div>

      {/* Tab Navigation */}
      <div className="mb-6 flex flex-wrap gap-2 border-b border-slate-200">
        {[
          { id: 'detect', label: 'Grid Scanner', icon: 'radar' },
          { id: 'config', label: 'Grid Configurator', icon: 'tune' },
          { id: 'graph', label: 'Connectivity Graph', icon: 'hub' },
          { id: 'euler', label: 'Eulerian Stats', icon: 'account_tree' },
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
        
        {/* GRID SCANNER TAB */}
        {activeTab === 'detect' && (
          <motion.div key="detect" initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -15 }} className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-6 glass-card rounded-3xl p-6 shadow-xl">
              <h2 className="text-xl font-bold text-slate-800 mb-4 font-display">Target Grid Viewport</h2>
              <div className="relative rounded-2xl overflow-hidden border border-slate-200 bg-slate-50 p-2">
                <img src={currentKolam.imageUrl} alt="Source" className="w-full object-contain max-h-[350px] rounded-xl" />
              </div>
            </div>

            <div className="lg:col-span-6 glass-card rounded-3xl p-6 shadow-xl space-y-6">
              <h2 className="text-xl font-bold text-slate-800 font-display">Extracted Grid Metrics</h2>
              
              <div className="space-y-4 font-mono text-xs">
                <div className="p-4 bg-purple-50 border border-purple-100 rounded-2xl flex justify-between items-center text-purple-700">
                  <span className="font-bold">Detected Grid Scale</span>
                  <span className="font-extrabold text-sm">{dotGrid.gridLabel} Grid</span>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  {[
                    { label: 'Total Pulli Nodes', value: dotGrid.count || detectedDots.length, icon: 'apps' },
                    { label: 'Calculated Spacing', value: `${dotGrid.spacing || 0}px`, icon: 'space_bar' },
                    { label: 'Node Symmetry Score', value: currentKolam.symmetry?.alignmentScore ? `${currentKolam.symmetry.alignmentScore.toFixed(1)}%` : 'N/A', icon: 'align_horizontal_center' },
                    { label: 'Topology Fit', value: currentKolam.analysisData?.neuralFit || 'Optimal', icon: 'sync' },
                  ].map((m) => (
                    <div key={m.label} className="p-4 bg-slate-50 border border-slate-200 rounded-xl">
                      <div className="flex items-center gap-1 text-slate-500 mb-1">
                        <span className="material-symbols-outlined text-xs text-purple-600">{m.icon}</span>
                        <span className="text-[9px] font-bold uppercase tracking-wider">{m.label}</span>
                      </div>
                      <div className="text-base font-extrabold text-slate-800">{m.value}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* GRID CONFIGURATOR TAB */}
        {activeTab === 'config' && (
          <motion.div key="config" initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -15 }} className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-5 glass-card rounded-3xl p-6 shadow-xl space-y-6">
              <h2 className="text-xl font-bold text-slate-800 font-display">Grid Configurator</h2>
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl text-[10px] font-mono text-slate-500 leading-relaxed space-y-2">
                <span className="font-bold text-purple-600 block">INTERACTIVE TOPOLOGICAL NODES</span>
                <p>Click individual dots on the board layout to dynamically toggle node exclusions for the mathematical solver paths.</p>
                <div className="flex justify-between items-center bg-white p-2 rounded border border-slate-200 mt-2 text-[9px] font-bold">
                  <span>Excluded Node Count:</span>
                  <span className="text-red-500 font-extrabold">{disabledNodes.length} Nodes</span>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7 glass-card rounded-3xl p-6 shadow-xl text-center">
              <h2 className="text-xl font-bold text-slate-800 mb-4 font-display">Dot Matrix Layout ({dotGrid.gridLabel})</h2>
              {detectedDots.length > 0 ? (
                <div className="relative p-6 bg-slate-50 border border-slate-200 rounded-2xl max-w-[380px] mx-auto overflow-hidden">
                  <div className="grid gap-3" style={{ gridTemplateColumns: `repeat(${dotGrid.cols || 5}, minmax(0, 1fr))` }}>
                    {detectedDots.map((dot, idx) => {
                      const isDisabled = disabledNodes.includes(idx);
                      return (
                        <button key={idx} onClick={() => toggleNode(idx)}
                          className={`aspect-square rounded-full font-bold font-mono text-[9px] flex items-center justify-center transition-all ${
                            isDisabled ? 'bg-slate-200 text-slate-400 border border-slate-300' : 'bg-purple-600 text-white shadow-md hover:scale-110'
                          }`}>
                          {idx}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <div className="p-6 bg-slate-50 border border-slate-200 rounded-2xl max-w-[380px] mx-auto text-slate-400 font-mono text-xs">
                  Grid layout requires active pipeline coordinates.
                </div>
              )}
            </div>
          </motion.div>
        )}

        {/* CONNECTIVITY GRAPH TAB */}
        {activeTab === 'graph' && (
          <motion.div key="graph" initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -15 }} className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-7 glass-card rounded-3xl p-6 shadow-xl relative overflow-hidden">
              <h2 className="text-xl font-bold text-slate-800 mb-4 font-display">Interactive Connectivity Graph</h2>
              <div className="relative rounded-2xl overflow-hidden border border-slate-200 bg-white p-1 aspect-square max-h-[420px] mx-auto">
                <canvas ref={graphCanvasRef} width={400} height={400} className="w-full h-full rounded-xl" />
              </div>
            </div>

            <div className="lg:col-span-5 glass-card rounded-3xl p-6 shadow-xl space-y-6">
              <h2 className="text-xl font-bold text-slate-800 font-display">Graph Analytics</h2>
              <p className="text-xs text-slate-500 leading-normal">
                Extracted from the NetworkX adjacency matrices. Edge configurations update in real-time as nodes are modified.
              </p>
              
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl font-mono text-xs space-y-3">
                <div className="flex justify-between">
                  <span>Graph Node Count</span>
                  <span className="font-bold text-purple-600">{graph.stats?.nodeCount || graph.nodes?.length || 0} Nodes</span>
                </div>
                <div className="flex justify-between">
                  <span>Adjacency Edge Count</span>
                  <span className="font-bold text-purple-600">{graph.stats?.edgeCount || graph.edges?.length || 0} Edges</span>
                </div>
                <div className="flex justify-between">
                  <span>Graph Density</span>
                  <span className="font-bold text-purple-600">{(graph.stats?.density || 0).toFixed(3)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Is Connected Graph</span>
                  <span className={`font-bold ${graph.stats?.isConnected ? 'text-green-600' : 'text-amber-500'}`}>
                    {graph.stats?.isConnected ? 'True (Connected)' : 'False (Disconnected)'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Average Node Degree</span>
                  <span className="font-bold text-purple-600">{(graph.stats?.avgDegree || 0).toFixed(2)}</span>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* EULERIAN PATH TAB */}
        {activeTab === 'euler' && (
          <motion.div key="euler" initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -15 }} className="glass-card rounded-3xl p-6 shadow-xl max-w-2xl mx-auto py-12 text-center relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-purple-500 via-fuchsia-500 to-pink-500"></div>
            
            <div className="w-20 h-20 bg-purple-50 border border-purple-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <span className="material-symbols-outlined text-4xl text-purple-600">account_tree</span>
            </div>

            <h3 className="text-2xl font-black text-slate-800 mb-2 font-display">Eulerian Graph Solvers</h3>
            <p className="text-slate-500 text-sm max-w-md mx-auto mb-8">
              Verify if the drawn line paths represent Eulerian paths (visiting every connection edge exactly once in a single loop).
            </p>

            <div className="grid grid-cols-2 gap-4 max-w-md mx-auto font-mono text-xs text-left mb-8">
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl">
                <span className="text-[10px] text-slate-500 uppercase block mb-1">Has Eulerian Path</span>
                <span className={`text-sm font-extrabold flex items-center gap-1 ${graph.euler?.hasPath ? 'text-green-600' : 'text-red-500'}`}>
                  <span className="material-symbols-outlined text-sm">{graph.euler?.hasPath ? 'check_circle' : 'cancel'}</span>
                  {graph.euler?.hasPath ? 'Yes' : 'No'}
                </span>
              </div>
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl">
                <span className="text-[10px] text-slate-500 uppercase block mb-1">Odd Valence Vertices</span>
                <span className="text-sm font-extrabold text-purple-600">{graph.euler?.oddVertices || 0} Odd Vertices</span>
              </div>
            </div>
            
            <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl max-w-md mx-auto font-mono text-xs text-left mb-8">
              <span className="text-[10px] text-slate-500 uppercase block mb-1.5">Euler Cycle Basis</span>
              {graph.cycles && graph.cycles.length > 0 ? (
                <div className="space-y-1 max-h-[120px] overflow-y-auto pr-2">
                  {graph.cycles.map((cycle, idx) => (
                    <div key={idx} className="p-1 bg-white border border-slate-100 rounded text-[10px] text-slate-600">
                      Cycle #{idx + 1}: [{cycle.join(' → ')}]
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-[10px] text-slate-400">No cycles identified in topological structure.</p>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default GridAnalysis;
