import React, { useState, useEffect, useRef } from 'react';

const SoundController = () => {
  const [muted, setMuted] = useState(true);
  const audioCtxRef = useRef(null);
  const droneNodeRef = useRef(null);
  const droneGainRef = useRef(null);

  // Initialize Audio Context on demand
  const initAudio = () => {
    if (!audioCtxRef.current) {
      audioCtxRef.current = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (audioCtxRef.current.state === 'suspended') {
      audioCtxRef.current.resume();
    }
  };

  // Synthesize ambient drone
  const startDrone = () => {
    if (muted || !audioCtxRef.current) return;
    try {
      const ctx = audioCtxRef.current;
      
      // Stop existing drone if running
      stopDrone();

      const mainGain = ctx.createGain();
      mainGain.gain.setValueAtTime(0, ctx.currentTime);
      mainGain.gain.linearRampToValueAtTime(0.06, ctx.currentTime + 2); // soft fade in
      
      // Frequencies for classical drone (low C harmonic series: C2, C3, G3)
      const freqs = [65.41, 130.81, 196.00];
      const oscillators = [];

      freqs.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(freq + (Math.random() - 0.5) * 0.5, ctx.currentTime); // subtle detune
        
        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(idx === 0 ? 120 : 250, ctx.currentTime);
        filter.Q.setValueAtTime(1.5, ctx.currentTime);

        osc.connect(filter);
        filter.connect(mainGain);
        osc.start();
        oscillators.push(osc);
      });

      mainGain.connect(ctx.destination);
      
      droneNodeRef.current = oscillators;
      droneGainRef.current = mainGain;
    } catch (e) {
      console.warn('Drone error:', e);
    }
  };

  const stopDrone = () => {
    if (droneNodeRef.current) {
      const ctx = audioCtxRef.current;
      const gain = droneGainRef.current;
      if (gain && ctx) {
        try {
          gain.gain.setValueAtTime(gain.gain.value, ctx.currentTime);
          gain.gain.linearRampToValueAtTime(0, ctx.currentTime + 1.0); // fade out
        } catch (e) {}
      }
      setTimeout(() => {
        if (droneNodeRef.current) {
          droneNodeRef.current.forEach(osc => {
            try { osc.stop(); } catch(e) {}
          });
          droneNodeRef.current = null;
        }
      }, 1100);
    }
  };

  // Synthesize high-tech click
  const playClick = (freq = 800, dur = 0.08) => {
    if (muted) return;
    initAudio();
    try {
      const ctx = audioCtxRef.current;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(100, ctx.currentTime + dur);

      gain.gain.setValueAtTime(0.08, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + dur);
    } catch (e) {}
  };

  // Synthesize sparkling temple chimes
  const playChime = () => {
    if (muted) return;
    initAudio();
    try {
      const ctx = audioCtxRef.current;
      // Bell chords: E5, G5, B5, D6, E6
      const freqs = [659.25, 783.99, 987.77, 1174.66, 1318.51];
      
      freqs.forEach((freq, index) => {
        setTimeout(() => {
          if (muted) return;
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();

          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, ctx.currentTime);
          
          gain.gain.setValueAtTime(0.04, ctx.currentTime);
          gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 1.5);

          osc.connect(gain);
          gain.connect(ctx.destination);
          
          osc.start();
          osc.stop(ctx.currentTime + 1.6);
        }, index * 100); // progressive delayed play for chime spray
      });
    } catch(e) {}
  };

  // Synthesize AI scan laser sweep
  const playScan = (dur = 0.8) => {
    if (muted) return;
    initAudio();
    try {
      const ctx = audioCtxRef.current;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const filter = ctx.createBiquadFilter();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(100, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(1200, ctx.currentTime + dur);

      filter.type = 'peaking';
      filter.frequency.setValueAtTime(300, ctx.currentTime);
      filter.frequency.exponentialRampToValueAtTime(2000, ctx.currentTime + dur);

      gain.gain.setValueAtTime(0.01, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.03, ctx.currentTime + dur * 0.2);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + dur);
    } catch(e) {}
  };

  // Expose sound methods globally
  useEffect(() => {
    window.kolamSound = {
      playClick: (freq, dur) => playClick(freq, dur),
      playChime: () => playChime(),
      playScan: (dur) => playScan(dur),
      isMuted: () => muted,
    };
  }, [muted]);

  // Restart drone on state toggle
  useEffect(() => {
    if (!muted) {
      initAudio();
      startDrone();
    } else {
      stopDrone();
    }
    return () => stopDrone();
  }, [muted]);

  const handleToggle = () => {
    setMuted(!muted);
  };

  return (
    <button
      onClick={handleToggle}
      className={`relative h-10 px-4 rounded-xl border flex items-center gap-2.5 transition-all duration-300 ${
        muted 
          ? 'bg-slate-900/40 border-slate-700/50 text-slate-400 hover:text-slate-200' 
          : 'bg-indigo-500/10 border-indigo-500/40 text-indigo-400 glow-border-purple'
      }`}
      title={muted ? "Enable Ambient Audio" : "Mute Sound"}
    >
      {/* Dynamic Sound Equalizer Visualizer */}
      <div className="flex items-center gap-0.5 h-3.5 w-4">
        {[
          { h: 'h-2.5', a: 'animate-pulse' },
          { h: 'h-3.5', a: 'animate-bounce [animation-delay:0.1s]' },
          { h: 'h-1.5', a: 'animate-pulse [animation-delay:0.2s]' },
          { h: 'h-3.0', a: 'animate-bounce [animation-delay:0.3s]' },
        ].map((bar, idx) => (
          <span
            key={idx}
            className={`w-0.5 rounded-full bg-current transition-all duration-300 ${
              muted ? 'h-1.5 scale-y-50 opacity-40' : `${bar.h} ${bar.a}`
            }`}
          />
        ))}
      </div>
      <span className="text-xs font-bold font-mono tracking-wider">
        {muted ? 'AUDIO_OFF' : 'AUDIO_ON'}
      </span>
    </button>
  );
};

export default SoundController;
