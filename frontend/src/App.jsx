import { BrowserRouter as Router, Routes, Route, Link, useLocation, useNavigate, Navigate } from 'react-router-dom'
import { useStore } from './store'
import Landing from './pages/Landing'
import Studio from './pages/Studio'
import Generator from './pages/Generator'
import Tutorial from './pages/Tutorial'
import Explore from './pages/Explore'
import Auth from './pages/Auth'
import Analytics from './pages/Analytics'
import './index.css'

import {
  LayoutDashboard,
  Upload,
  Binary,
  Compass,
  Activity,
  Wand2,
  BookOpen,
  LogOut,
  User,
  GitBranch,
  Search,
  CheckCircle,
  HelpCircle,
  Eye,
  Sliders,
  Award,
  Layers
} from 'lucide-react'

// --- Protected Route Gatekeeper Wrapper ---
function ProtectedRoute({ children }) {
  const user = useStore((state) => state.user)
  const token = useStore((state) => state.token)
  
  if (!user || !token) {
    return <Navigate to="/login" replace />
  }
  return children
}

// --- Left Navigation Sidebar for Protected Workspace ---
function Sidebar() {
  const user = useStore((state) => state.user)
  const logout = useStore((state) => state.logout)
  const location = useLocation()
  const navigate = useNavigate()

  const handleLogoutClick = (e) => {
    e.preventDefault()
    logout()
    navigate('/')
  }

  const menuGroups = [
    {
      label: 'Core Pipeline',
      items: [
        { path: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
        { path: '/studio?step=0', label: 'Upload & Preprocess', icon: Upload },
        { path: '/studio?step=2', label: 'Dot Grid Extraction', icon: Binary },
        { path: '/studio?step=3', label: 'Pattern Detection', icon: Search },
        { path: '/studio?step=4', label: 'Classification', icon: Eye },
        { path: '/studio?step=5', label: 'Graph Analysis', icon: GitBranch },
        { path: '/analytics?tab=graph', label: 'One-Stroke Validator', icon: CheckCircle },
        { path: '/analytics?tab=symmetry', label: 'Symmetry Analysis', icon: Sliders },
        { path: '/analytics?tab=complexity', label: 'Complexity Analyzer', icon: Award }
      ]
    },
    {
      label: 'Creative Studio',
      items: [
        { path: '/generate?style=Sikku', label: 'AI Generator', icon: Wand2 },
        { path: '/generate', label: 'Create Custom Pattern', icon: Sliders },
        { path: '/studio?view=3d', label: '3D Preview', icon: Layers },
        { path: '/tutorial', label: 'Chalk Guide Gen', icon: BookOpen },
        { path: '/analytics?tab=genome', label: 'Kolam Genome Gen', icon: Binary }
      ]
    },
    {
      label: 'Research Hub',
      items: [
        { path: '/explore?hub=true', label: 'Research Hub', icon: BookOpen },
        { path: '/explore?archive=true', label: 'Heritage Archive', icon: Compass },
        { path: '/explore', label: 'Explore Patterns', icon: Search },
        { path: '/explore?similar=true', label: 'Similar Search', icon: Search }
      ]
    }
  ]

  return (
    <aside className="sidebar">
      <div className="sidebar-top">
        <Link to="/dashboard" className="sidebar-brand">Kolam AI</Link>
        <span className="sidebar-version">v2.4</span>
      </div>
      
      <nav className="sidebar-menu">
        {menuGroups.map((group, gi) => (
          <div key={gi} className="sidebar-group">
            <div className="sidebar-group-label">{group.label}</div>
            <div className="sidebar-links">
              {group.items.map((item, ii) => {
                const IconComponent = item.icon
                const isActive = (location.pathname + location.search) === item.path || 
                                 (location.pathname === item.path.split('?')[0] && !location.search && !item.path.includes('?'))
                return (
                  <Link
                    key={ii}
                    to={item.path}
                    className={`sidebar-link ${isActive ? 'active' : ''}`}
                  >
                    <IconComponent size={16} />
                    <span>{item.label}</span>
                  </Link>
                )
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="sidebar-footer">
        {user && (
          <div className="sidebar-user">
            <div className="sidebar-avatar">
              {user.name.charAt(0).toUpperCase()}
            </div>
            <div className="sidebar-username" title={user.name}>
              {user.name}
            </div>
          </div>
        )}
        <a href="#logout" className="sidebar-logout" onClick={handleLogoutClick}>
          <LogOut size={14} />
          <span>Logout</span>
        </a>
      </div>
    </aside>
  )
}

// --- Top Sticky Navbar for Public Views ---
function PublicNavbar() {
  const user = useStore((state) => state.user)
  const token = useStore((state) => state.token)
  const logout = useStore((state) => state.logout)
  const location = useLocation()
  const navigate = useNavigate()

  const handleLogoutClick = () => {
    logout()
    navigate('/')
  }

  return (
    <nav className="navbar">
      <Link to="/" className="nav-brand">Kolam AI</Link>
      <div className="nav-links">
        <Link to="/" className={`nav-link ${location.pathname === '/' ? 'active' : ''}`}>Home</Link>
        {user && token ? (
          <>
            <Link to="/explore" className={`nav-link ${location.pathname === '/explore' ? 'active' : ''}`}>Explore</Link>
            <Link to="/dashboard" className="btn btn-outline" style={{ padding: '0.4rem 1rem', fontSize: '0.85rem' }}>
              Dashboard
            </Link>
            <button 
              className="btn btn-ghost" 
              style={{ padding: '0.4rem 1rem', fontSize: '0.85rem', color: 'var(--error-color)' }}
              onClick={handleLogoutClick}
            >
              Logout
            </button>
          </>
        ) : (
          <>
            <Link to="/login" className="btn btn-ghost" style={{ padding: '0.4rem 1rem', fontSize: '0.85rem' }}>
              Login
            </Link>
            <Link to="/login" className="btn btn-primary" style={{ padding: '0.4rem 1rem', fontSize: '0.85rem' }}>
              Get Started
            </Link>
          </>
        )}
      </div>
    </nav>
  )
}

// --- Central Layout Selector ---
function LayoutShell() {
  const location = useLocation()
  const user = useStore((state) => state.user)
  const token = useStore((state) => state.token)
  
  // Public pages or login pages use the standard public layout shell
  const isPublicRoute = location.pathname === '/' || location.pathname === '/login'

  if (isPublicRoute) {
    return (
      <div className="app-public-layout">
        <PublicNavbar />
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/login" element={
            user && token ? <Navigate to="/dashboard" replace /> : <Auth />
          } />
        </Routes>
      </div>
    )
  }

  // Workspace pages use the fixed sidebar layout shell
  return (
    <div className="app-sidebar-layout">
      <Sidebar />
      <main className="main-content">
        <Routes>
          <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
          <Route path="/studio" element={<ProtectedRoute><Studio /></ProtectedRoute>} />
          <Route path="/analytics" element={<ProtectedRoute><Analytics /></ProtectedRoute>} />
          <Route path="/generate" element={<ProtectedRoute><Generator /></ProtectedRoute>} />
          <Route path="/explore" element={<ProtectedRoute><Explore /></ProtectedRoute>} />
          <Route path="/tutorial" element={<ProtectedRoute><Tutorial /></ProtectedRoute>} />
          {/* Fallback routing */}
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </main>
    </div>
  )
}

export default function App() {
  return (
    <Router>
      <LayoutShell />
    </Router>
  )
}
