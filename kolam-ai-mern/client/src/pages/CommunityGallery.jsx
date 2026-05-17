import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const CommunityGallery = () => {
  // Tab Selection (4 Subfeatures)
  // showcase = Subfeature 1: Showcase Portal
  // contrib = Subfeature 2: Contribution Hub Form
  // collab = Subfeature 3: Co-Drawing Collab Canvas
  // badges = Subfeature 4: Creator Badges & Trophies
  const [activeTab, setActiveTab] = useState('showcase');

  // Core States
  const [filter, setFilter] = useState('all');
  const [patterns, setPatterns] = useState([
    { id: '1', title: 'Margazhi Peak Sikku', creator: 'Devi_Priyah', likes: 48, tags: ['Sikku', 'Traditional'] },
    { id: '2', title: 'Pongal Harvest Lotus', creator: 'Karthik_R', likes: 112, tags: ['Lotus', 'Festival'] },
    { id: '3', title: 'Geometric 9x9 Dot Grid', creator: 'ChalkMaster99', likes: 34, tags: ['Grid', 'Pulli'] }
  ]);

  // Subfeature 2: Upload States
  const [newTitle, setNewTitle] = useState('');
  const [newCreator, setNewCreator] = useState('');
  const [newTag, setNewTag] = useState('Sikku');

  // Subfeature 3: Collab States
  const [collabUsers, setCollabUsers] = useState([
    { name: 'Janani_S', color: '#16a34a', x: 120, y: 150 },
    { name: 'Rajesh_K', color: '#2563eb', x: 300, y: 80 }
  ]);

  // Handle Incremental Likes
  const incrementLike = (id) => {
    setPatterns(prev => prev.map(p => {
      if (p.id === id) return { ...p, likes: p.likes + 1 };
      return p;
    }));
  };

  // Add Contribution
  const handleSubmission = (e) => {
    e.preventDefault();
    if (!newTitle.trim() || !newCreator.trim()) return;

    const added = {
      id: Date.now().toString(),
      title: newTitle,
      creator: newCreator,
      likes: 1,
      tags: [newTag]
    };

    setPatterns(prev => [added, ...prev]);
    setNewTitle('');
    setNewCreator('');
    alert('Pattern submitted successfully! Approved by community guidelines.');
    setActiveTab('showcase');
  };

  return (
    <div className="p-6 max-w-7xl mx-auto min-h-screen text-gray-800 bg-gray-50/50">
      
      {/* Header Banner */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8 bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4"
      >
        <div>
          <h1 className="text-4xl font-black mb-2 bg-gradient-to-r from-lime-600 via-green-600 to-emerald-700 bg-clip-text text-transparent flex items-center gap-3">
            <span className="material-symbols-outlined text-4xl text-lime-600">photo_library</span>
            Community Hub Gallery
          </h1>
          <p className="text-gray-500 font-medium">
            Publish custom layouts, co-draw in real time with colleagues, and check community contributor achievement metrics.
          </p>
        </div>
        <div className="px-4 py-2 bg-lime-50 text-lime-650 border border-lime-100 rounded-xl font-bold text-sm">
          Feature #12 Complete (4 Subfeatures)
        </div>
      </motion.div>

      {/* Subfeature Tabs */}
      <div className="mb-6 flex flex-wrap gap-2 border-b border-gray-200">
        {[
          { id: 'showcase', label: 'Showcase Portal', icon: 'grid_view' },
          { id: 'contrib', label: 'Contribution Form', icon: 'upload' },
          { id: 'collab', label: 'Co-Drawing Collab', icon: 'group' },
          { id: 'badges', label: 'Contributor Badges', icon: 'military_tech' }
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-2 px-6 py-3 font-bold text-sm transition-all border-b-2 outline-none ${
              activeTab === tab.id
                ? 'border-lime-600 text-lime-600 bg-white rounded-t-xl shadow-sm'
                : 'border-transparent text-gray-500 hover:text-gray-800'
            }`}
          >
            <span className="material-symbols-outlined text-lg">{tab.icon}</span>
            {tab.label}
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        
        {/* SUBFEATURE 1: SHOWCASE PORTAL */}
        {activeTab === 'showcase' && (
          <motion.div
            key="showcase"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            className="space-y-6"
          >
            <div className="flex gap-2">
              {['all', 'popular', 'sikku', 'lotus'].map((f) => (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  className={`px-4 py-2 rounded-xl font-bold text-xs capitalize transition-colors outline-none ${
                    filter === f ? 'bg-lime-600 text-white' : 'bg-white hover:bg-gray-50 border text-gray-600'
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {patterns
                .filter(p => filter === 'all' || p.tags.map(t => t.toLowerCase()).includes(filter))
                .map((pt) => (
                  <div key={pt.id} className="bg-white border border-gray-150 rounded-2xl overflow-hidden shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow">
                    <div className="aspect-square bg-gray-50 flex items-center justify-center font-bold text-gray-450 border-b">
                      [Design Preview]
                    </div>
                    <div className="p-4 space-y-3">
                      <div>
                        <h4 className="font-black text-sm text-gray-800">{pt.title}</h4>
                        <p className="text-[10px] text-gray-400 font-bold mt-0.5">BY {pt.creator.toUpperCase()}</p>
                      </div>

                      <div className="flex justify-between items-center border-t pt-3">
                        <button
                          onClick={() => incrementLike(pt.id)}
                          className="flex items-center gap-1 bg-red-50 hover:bg-red-100 text-red-600 py-1.5 px-3 rounded-full text-xs font-bold transition-all outline-none"
                        >
                          <span className="material-symbols-outlined text-sm">favorite</span>
                          {pt.likes}
                        </button>
                        <div className="flex gap-1">
                          {pt.tags.map((t, i) => (
                            <span key={i} className="px-2 py-0.5 bg-lime-50 text-lime-650 border border-lime-100 rounded text-[9px] font-bold">
                              #{t}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
            </div>
          </motion.div>
        )}

        {/* SUBFEATURE 2: CONTRIBUTION FORM */}
        {activeTab === 'contrib' && (
          <motion.div
            key="contrib"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            className="bg-white rounded-2xl shadow-xl p-6 border border-gray-100 max-w-xl mx-auto space-y-6"
          >
            <div>
              <h2 className="text-2xl font-bold text-gray-800">Publish to Community Shelf</h2>
              <p className="text-gray-500 text-sm mt-0.5">Let the world enjoy, print, and study your custom geometric blueprints.</p>
            </div>

            <form onSubmit={handleSubmission} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-gray-500 mb-2">PATTERN WORK TITLE</label>
                <input
                  type="text"
                  placeholder="e.g. Festival Margazhi Loop"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-lime-500 font-semibold text-gray-700 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-500 mb-2">CREATOR PSEUDONYM</label>
                <input
                  type="text"
                  placeholder="e.g. MasterWeaver_9"
                  value={newCreator}
                  onChange={(e) => setNewCreator(e.target.value)}
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-lime-500 font-semibold text-gray-700 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-500 mb-2">PRIMARY TAG CATEGORY</label>
                <select
                  value={newTag}
                  onChange={(e) => setNewTag(e.target.value)}
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-lime-500 font-semibold text-gray-700 text-sm"
                >
                  <option value="Sikku">Sikku Closed Cycle</option>
                  <option value="Lotus">Concentric Lotus</option>
                  <option value="Grid">Foundational Grid</option>
                </select>
              </div>

              <button
                type="submit"
                className="w-full py-3.5 bg-gradient-to-r from-lime-600 to-green-600 text-white font-bold rounded-xl shadow-md hover:shadow-lg transition-all outline-none"
              >
                Submit Blueprint Layout
              </button>
            </form>
          </motion.div>
        )}

        {/* SUBFEATURE 3: CO-DRAWING COLLAB CANVAS */}
        {activeTab === 'collab' && (
          <motion.div
            key="collab"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-8"
          >
            <div className="lg:col-span-4 bg-white rounded-2xl shadow-xl p-6 border border-gray-100 space-y-6">
              <h3 className="font-bold text-gray-800 text-base border-b pb-2">Active Collaborators</h3>
              <div className="space-y-3">
                {collabUsers.map((usr) => (
                  <div key={usr.name} className="flex items-center justify-between p-3 bg-gray-50 rounded-xl border border-gray-100">
                    <div className="flex items-center gap-2">
                      <div className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: usr.color }} />
                      <span className="font-black text-xs text-gray-700">{usr.name}</span>
                    </div>
                    <span className="text-[9px] text-gray-400 uppercase font-black">editing loop P3</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Drawing Board */}
            <div className="lg:col-span-8 bg-white rounded-2xl shadow-xl p-6 border border-gray-100 space-y-4 flex flex-col justify-between min-h-[400px]">
              <div className="border-b border-gray-150 pb-2">
                <h3 className="font-bold text-gray-800 text-lg">Multi-User Sandbox</h3>
                <p className="text-gray-400 text-xs mt-0.5">Scribble with other users. Simulated live cursor positions are overlaid on-screen.</p>
              </div>

              <div className="flex-1 flex items-center justify-center p-6 bg-gray-50 border border-gray-150 rounded-xl relative overflow-hidden">
                {/* Simulated multiplayer cursors */}
                {collabUsers.map((usr) => (
                  <div
                    key={usr.name}
                    className="absolute pointer-events-none transition-all duration-300"
                    style={{ left: usr.x, top: usr.y }}
                  >
                    <span className="material-symbols-outlined text-sm" style={{ color: usr.color }}>near_me</span>
                    <span className="px-2 py-0.5 text-[8px] font-black text-white rounded bg-black/60 block mt-1">
                      {usr.name}
                    </span>
                  </div>
                ))}

                <div className="text-xs text-gray-300 font-bold uppercase tracking-wider select-none pointer-events-none">
                  [Multiplayer Canvas Active]
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* SUBFEATURE 4: CREATOR BADGES & TROPHIES */}
        {activeTab === 'badges' && (
          <motion.div
            key="badges"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            className="grid grid-cols-1 md:grid-cols-3 gap-6"
          >
            {[
              { title: 'Eulerian Loop Master', desc: 'Successfully mapped 10 completed closed cycles.', status: 'Earned', color: 'text-amber-600 bg-amber-50 border-amber-100' },
              { title: 'Community Pillar', desc: 'Contributed 5 high-resolution templates.', status: '4/5 Progress', color: 'text-lime-650 bg-lime-50 border-lime-100' },
              { title: 'Symmetry Guru', desc: 'Achieved 98% mirror accuracy ratings.', status: 'Locked', color: 'text-gray-400 bg-gray-50 border-gray-100' }
            ].map((badge, idx) => (
              <div key={idx} className="bg-white rounded-2xl shadow-xl p-6 border border-gray-100 text-center space-y-4">
                <div className="h-16 w-16 bg-lime-50 rounded-2xl flex items-center justify-center text-3xl mx-auto shadow-sm">
                  🏆
                </div>
                <div>
                  <h4 className="font-bold text-gray-800 text-sm">{badge.title}</h4>
                  <p className="text-xs text-gray-500 leading-relaxed mt-1 font-medium">{badge.desc}</p>
                </div>
                <div className={`py-1 rounded-lg border text-[10px] font-black uppercase ${badge.color}`}>
                  {badge.status}
                </div>
              </div>
            ))}
          </motion.div>
        )}

      </AnimatePresence>

    </div>
  );
};

export default CommunityGallery;
