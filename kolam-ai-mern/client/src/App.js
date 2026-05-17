import { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import TopNavBar from './components/TopNavBar';

// Feature Components (All 15 Features)
import Dashboard from './pages/Dashboard';
import UploadPreprocess from './pages/UploadPreprocess';
import PatternDetection from './pages/PatternDetection';
import StepByStep from './pages/StepByStep';
import GridAnalysis from './pages/GridAnalysis';
import SymmetryDetection from './pages/SymmetryDetection';
import AIGenerator from './pages/AIGenerator';
import DrawingCanvas from './pages/DrawingCanvas';
import DifficultyClassifier from './pages/DifficultyClassifier';
import ColorPalette from './pages/ColorPalette';
import Preview3D from './pages/Preview3D';
import KolamHistory from './pages/KolamHistory';
import CommunityGallery from './pages/CommunityGallery';
import ARTryOn from './pages/ARTryOn';
import VideoGenerator from './pages/VideoGenerator';

// New Research Modules Phase 1
import CulturalAuthenticity from './pages/CulturalAuthenticity';
import ExplainableAI from './pages/ExplainableAI';
import AdvancedEuler from './pages/AdvancedEuler';

// New Research Modules Phase 2
import GNNIntelligence from './pages/GNNIntelligence';
import AIRestoration from './pages/AIRestoration';
import ProceduralGeometry from './pages/ProceduralGeometry';
import VectorSearch from './pages/VectorSearch';
import CreativityControl from './pages/CreativityControl';
import DatasetStudio from './pages/DatasetStudio';
import MultiplayerStudio from './pages/MultiplayerStudio';
import ResearchHub from './pages/ResearchHub';

function App() {
  const [sidebarOpen, setSidebarOpen] = useState(true);

  // Reverted wrap helper to render component directly
  const wrap = (Component) => <Component />;

  return (
    <Router>
      <div className="flex h-screen w-full bg-gradient-to-br from-gray-50 via-purple-50/20 to-pink-50/20 text-gray-800 overflow-hidden font-sans">
        
        {/* Sidebar Navigation */}
        <Sidebar isOpen={sidebarOpen} setIsOpen={setSidebarOpen} />
        
        {/* Main Content */}
        <main className="relative flex-1 flex flex-col min-w-0 overflow-y-auto transition-all duration-300">
          {/* Top Navigation Bar */}
          <TopNavBar onMenuClick={() => setSidebarOpen(!sidebarOpen)} />
          
          {/* Routes Wrapper */}
          <div className="flex-1 overflow-y-auto">
            <Routes>
              <Route path="/" element={wrap(Dashboard)} />
              <Route path="/upload" element={wrap(UploadPreprocess)} />
              <Route path="/detect" element={wrap(PatternDetection)} />
              <Route path="/steps" element={wrap(StepByStep)} />
              <Route path="/grid" element={wrap(GridAnalysis)} />
              <Route path="/symmetry" element={wrap(SymmetryDetection)} />
              <Route path="/generate" element={wrap(AIGenerator)} />
              <Route path="/draw" element={wrap(DrawingCanvas)} />
              <Route path="/difficulty" element={wrap(DifficultyClassifier)} />
              <Route path="/colors" element={wrap(ColorPalette)} />
              <Route path="/3d" element={wrap(Preview3D)} />
              <Route path="/history" element={wrap(KolamHistory)} />
              <Route path="/gallery" element={wrap(CommunityGallery)} />
              <Route path="/ar" element={wrap(ARTryOn)} />
              <Route path="/video" element={wrap(VideoGenerator)} />
              
              {/* Central Research Hub */}
              <Route path="/research" element={wrap(ResearchHub)} />

              {/* Research Phase 1 */}
              <Route path="/culture" element={wrap(CulturalAuthenticity)} />
              <Route path="/xai" element={wrap(ExplainableAI)} />
              <Route path="/euler-analytics" element={wrap(AdvancedEuler)} />

              {/* Research Phase 2 */}
              <Route path="/gnn" element={wrap(GNNIntelligence)} />
              <Route path="/restoration" element={wrap(AIRestoration)} />
              <Route path="/procedural" element={wrap(ProceduralGeometry)} />
              <Route path="/search" element={wrap(VectorSearch)} />
              <Route path="/creativity" element={wrap(CreativityControl)} />
              <Route path="/dataset" element={wrap(DatasetStudio)} />
              <Route path="/multiplayer" element={wrap(MultiplayerStudio)} />

              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </div>
        </main>
      </div>
    </Router>
  );
}

export default App;
