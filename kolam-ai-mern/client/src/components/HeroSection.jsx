import React from 'react';

const HeroSection = () => {
  return (
    <section className="glass-panel neural-grid rounded-2xl p-8 relative overflow-hidden">
      {/* Background Gradient Overlay */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-tertiary/5 pointer-events-none"></div>
      
      <div className="relative z-10">
        <div className="flex items-start justify-between">
          {/* Left Content */}
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary to-tertiary flex items-center justify-center shadow-lg">
                <span className="material-symbols-outlined text-on-primary text-2xl">neurology</span>
              </div>
              <div>
                <h1 className="font-display-lg text-on-surface">Neural Core Alpha</h1>
                <p className="font-body-md text-outline">Advanced Pattern Recognition System</p>
              </div>
            </div>
            
            <p className="font-body-lg text-on-surface-variant max-w-2xl mb-6">
              Real-time kolam pattern analysis powered by deep learning. Extract symmetry, detect fractals, 
              and visualize neural activations with enterprise-grade precision.
            </p>

            {/* Stats Row */}
            <div className="flex gap-6">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-primary">speed</span>
                <div>
                  <p className="font-label-sm text-outline">Inference Speed</p>
                  <p className="font-headline-md text-on-surface">47ms</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-tertiary">analytics</span>
                <div>
                  <p className="font-label-sm text-outline">Accuracy</p>
                  <p className="font-headline-md text-on-surface">98.4%</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-secondary">memory</span>
                <div>
                  <p className="font-label-sm text-outline">Models Loaded</p>
                  <p className="font-headline-md text-on-surface">3/3</p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Status */}
          <div className="flex flex-col items-end gap-3">
            {/* Live Status Badge */}
            <div className="flex items-center gap-2 px-4 py-2 bg-surface-container rounded-xl border border-outline-variant">
              <div className="w-2 h-2 bg-tertiary rounded-full animate-pulse-dot"></div>
              <span className="font-label-md text-on-surface">System Online</span>
            </div>

            {/* Version Badge */}
            <div className="px-4 py-2 bg-primary/10 rounded-xl border border-primary/20">
              <span className="font-label-sm text-primary">v2.4.1-alpha</span>
            </div>

            {/* Last Sync */}
            <div className="flex items-center gap-2 text-outline">
              <span className="material-symbols-outlined text-sm">sync</span>
              <span className="font-label-sm">Synced 2m ago</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
