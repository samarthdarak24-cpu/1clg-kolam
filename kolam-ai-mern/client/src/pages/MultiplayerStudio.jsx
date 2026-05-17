import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import useKolamStore from '../services/store';
import UploadRequiredBanner from '../components/UploadRequiredBanner';

const MultiplayerStudio = () => {
  const { currentKolam } = useKolamStore();
  const [activeUsers] = useState([
    { id: 1, name: 'You', color: '#7c3aed', bgClass: 'bg-purple-600' },
    { id: 2, name: 'Guest_492', color: '#ec4899', bgClass: 'bg-pink-500' },
    { id: 3, name: 'AI_Assistant', color: '#ea580c', bgClass: 'bg-orange-500' }
  ]);

  const canvasRef = useRef(null);

  // Mock guest cursor paths
  const [guest1Pos, setGuest1Pos] = useState({ x: 150, y: 120 });
  const [guest2Pos, setGuest2Pos] = useState({ x: 300, y: 220 });

  // Move guest cursors ambiently
  useEffect(() => {
    if (!currentKolam) return;

    let time = 0;
    const interval = setInterval(() => {
      time += 0.04;
      const g1x = 220 + Math.sin(time) * 110;
      const g1y = 160 + Math.cos(time * 1.5) * 80;

      const g2x = 250 + Math.cos(time * 0.8) * 90;
      const g2y = 200 + Math.sin(time * 1.2) * 70;

      setGuest1Pos({ x: g1x, y: g1y });
      setGuest2Pos({ x: g2x, y: g2y });
    }, 40);

    return () => clearInterval(interval);
  }, [currentKolam]);

  // Render static guide dots on collaborative canvas
  useEffect(() => {
    if (!currentKolam) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    const drawGrid = () => {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      const cx = canvas.width / 2;
      const cy = canvas.height / 2;
      const spacing = 50;
      const dotsCount = 5;
      const startX = cx - ((dotsCount - 1) * spacing) / 2;
      const startY = cy - ((dotsCount - 1) * spacing) / 2;

      ctx.fillStyle = 'rgba(124, 58, 237, 0.4)';
      for (let r = 0; r < dotsCount; r++) {
        for (let c = 0; c < dotsCount; c++) {
          ctx.beginPath();
          ctx.arc(startX + c * spacing, startY + r * spacing, 4, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    };

    drawGrid();
  }, [currentKolam]);

  if (!currentKolam) {
    return (
      <div className="p-6 max-w-7xl mx-auto min-h-screen text-slate-800">
        <motion.div 
          initial={{ opacity: 0, y: -20 }} 
          animate={{ opacity: 1, y: 0 }}
          className="mb-8 glass-card p-6 rounded-3xl relative overflow-hidden"
        >
          <div className="absolute top-0 right-0 w-96 h-96 bg-purple-500/5 rounded-full blur-3xl"></div>
          <h1 className="text-4xl font-extrabold mb-2 bg-clip-text text-transparent bg-gradient-to-r from-purple-600 via-fuchsia-600 to-pink-600 flex items-center gap-3">
            <span className="material-symbols-outlined text-4xl text-purple-600 animate-pulse">groups</span>
            Real-Time Multiplayer Studio
          </h1>
          <p className="text-slate-500 text-sm max-w-3xl">Collaboratively draw traditional rangoli designs, chat with teammates, and sync vector pipelines.</p>
        </motion.div>
        <UploadRequiredBanner featureName="Multiplayer Studio" />
      </div>
    );
  }

  return (
    <div className="p-6 max-w-7xl mx-auto min-h-screen text-slate-800">
      
      {/* Header Deck */}
      <motion.div 
        initial={{ opacity: 0, y: -20 }} 
        animate={{ opacity: 1, y: 0 }}
        className="mb-8 glass-card p-6 rounded-3xl relative overflow-hidden flex flex-col md:flex-row justify-between items-start md:items-center gap-4"
      >
        <div>
          <h1 className="text-4xl font-extrabold mb-2 bg-clip-text text-transparent bg-gradient-to-r from-purple-600 via-fuchsia-600 to-pink-600 flex items-center gap-3 font-display">
            <span className="material-symbols-outlined text-4xl text-purple-600">groups</span>
            Real-Time Multiplayer Studio
          </h1>
          <p className="text-slate-500 text-sm font-medium">
            Shared workspace for <strong className="text-purple-600 font-bold">{currentKolam.name}</strong> — active live session.
          </p>
        </div>
      </motion.div>

      {/* Main interface grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Col: Roster and Chat */}
        <div className="lg:col-span-4 space-y-6">
          {/* Active Collaborators */}
          <div className="glass-card rounded-3xl p-6 shadow-xl relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-purple-500 via-fuchsia-500 to-pink-500"></div>
            <h2 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2 font-display">
              <span className="material-symbols-outlined text-purple-600">person_play</span>
              Active Room Roster
            </h2>
            <div className="space-y-3">
              {activeUsers.map((user) => (
                <div key={user.id} className="flex items-center justify-between p-3 bg-slate-50 border border-slate-200 rounded-2xl shadow-sm">
                  <div className="flex items-center gap-3">
                    <span className={`w-8 h-8 rounded-full ${user.bgClass} text-white font-bold flex items-center justify-center text-xs shadow-sm`}>
                      {user.name.charAt(0)}
                    </span>
                    <span className="text-xs font-semibold text-slate-700">{user.name}</span>
                  </div>
                  <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
                </div>
              ))}
            </div>
          </div>

          {/* Sync Stats Logs */}
          <div className="glass-card rounded-3xl p-6 shadow-xl space-y-4">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest font-mono">Sync Telemetry</h3>
            <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl font-mono text-[10px] text-slate-500 space-y-2">
              <div className="flex justify-between"><span>CRDT Version</span><span className="text-purple-600 font-bold">CRDT_v4.2.1</span></div>
              <div className="flex justify-between"><span>Peer Synced Hashing</span><span className="text-purple-600 font-bold">SHA_512//d83a</span></div>
              <div className="flex justify-between"><span>Connection Port</span><span className="text-purple-600 font-bold">WebRTC://8090</span></div>
            </div>
          </div>
        </div>

        {/* Right Col: Shared Drawing Canvas */}
        <div className="lg:col-span-8">
          <div className="glass-card rounded-3xl p-6 shadow-2xl relative overflow-hidden flex flex-col h-full">
            <h2 className="text-xl font-bold text-slate-800 mb-4 font-display">Shared Drawing Canvas</h2>
            
            <div className="relative rounded-2xl overflow-hidden border border-slate-200 bg-white p-1 aspect-square max-h-[440px] mx-auto w-full">
              <canvas ref={canvasRef} width={450} height={450} className="w-full h-full rounded-xl" />

              {/* Guest Cursor Indicators */}
              <div className="absolute pointer-events-none transition-all duration-300" style={{ left: guest1Pos.x, top: guest1Pos.y }}>
                <span className="material-symbols-outlined text-pink-500 text-lg">near_me</span>
                <span className="bg-pink-500 text-white text-[8px] font-bold px-1.5 py-0.5 rounded-md shadow ml-1.5 uppercase font-mono">Guest_492</span>
              </div>

              <div className="absolute pointer-events-none transition-all duration-300" style={{ left: guest2Pos.x, top: guest2Pos.y }}>
                <span className="material-symbols-outlined text-orange-500 text-lg">near_me</span>
                <span className="bg-orange-500 text-white text-[8px] font-bold px-1.5 py-0.5 rounded-md shadow ml-1.5 uppercase font-mono">AI_Assistant</span>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default MultiplayerStudio;
