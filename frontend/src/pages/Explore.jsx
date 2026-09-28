import { useState, useMemo, useEffect } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { useStore } from '../store'
import { Search, Sliders, ExternalLink, HelpCircle, Download } from 'lucide-react'

const ALL_PATTERNS = [
  {
    id: 'lotus_star',
    title: 'Lotus Pond Star',
    type: 'SIKKU',
    difficulty: 'Intermediate',
    dots: '5×5',
    symmetry: 'D4',
    eulerian: 'Circuit',
    genome: 'KGM.05.SIK.D4.E1-L5A2-C42S',
    region: 'Tamil Nadu',
    era: 'Classical',
    crossings: 4,
    tags: ['Floral', 'Symmetry', 'Festival'],
    svg: (strokeColor) => (
      <svg viewBox="0 0 100 100" width="100%" height="100%">
        <rect width="100" height="100" fill="#f8f8f6" rx="6" />
        <circle cx="50" cy="50" r="30" fill="none" stroke="#e8e6e0" strokeWidth="1" strokeDasharray="2,2" />
        <rect x="35" y="35" width="30" height="30" fill="none" stroke={strokeColor} strokeWidth="1.2" transform="rotate(45, 50, 50)" />
        <rect x="35" y="35" width="30" height="30" fill="none" stroke={strokeColor} strokeWidth="1.2" />
        <circle cx="50" cy="50" r="3" fill={strokeColor} />
      </svg>
    )
  },
  {
    id: 'infinite_knot',
    title: 'Infinite Knot Matrix',
    type: 'PADI',
    difficulty: 'Advanced',
    dots: '7×7',
    symmetry: 'C4',
    eulerian: 'Circuit',
    genome: 'KGM.07.PAD.C4.E1-L9A3-C56X',
    region: 'Andhra Pradesh',
    era: 'Chola Dynasty',
    crossings: 12,
    tags: ['Geometric', 'Complex', 'Temple'],
    svg: (strokeColor) => (
      <svg viewBox="0 0 100 100" width="100%" height="100%">
        <rect width="100" height="100" fill="#f8f8f6" rx="6" />
        <rect x="20" y="20" width="60" height="60" fill="none" stroke={strokeColor} strokeWidth="1.5" />
        <rect x="30" y="30" width="40" height="40" fill="none" stroke={strokeColor} strokeWidth="1.2" />
        <rect x="40" y="40" width="20" height="20" fill="none" stroke={strokeColor} strokeWidth="1" />
        <line x1="50" y1="10" x2="50" y2="90" stroke={strokeColor} strokeWidth="0.8" strokeDasharray="3,3" />
      </svg>
    )
  },
  {
    id: 'simple_diya',
    title: 'Simple Diya Flow',
    type: 'PULLI',
    difficulty: 'Beginner',
    dots: '3×3',
    symmetry: 'D1',
    eulerian: 'Path',
    genome: 'KGM.03.PUL.D1.E0-M4R1-S22A',
    region: 'Karnataka',
    era: 'Modern',
    crossings: 0,
    tags: ['Beginner', 'Festival', 'Diwali'],
    svg: (strokeColor) => (
      <svg viewBox="0 0 100 100" width="100%" height="100%">
        <rect width="100" height="100" fill="#f8f8f6" rx="6" />
        <path d="M 50 20 C 35 45, 30 65, 50 80 C 70 65, 65 45, 50 20 Z" fill="none" stroke={strokeColor} strokeWidth="1.5" />
        <circle cx="50" cy="50" r="2" fill={strokeColor} />
      </svg>
    )
  },
  {
    id: 'tanjore_loop',
    title: 'Tanjore Temple Loop',
    type: 'SIKKU',
    difficulty: 'Advanced',
    dots: '11×11',
    symmetry: 'D4',
    eulerian: 'Circuit',
    genome: 'KGM.11.SIK.D4.E1-L15A5-C88K',
    region: 'Tamil Nadu',
    era: 'Chola Dynasty',
    crossings: 16,
    tags: ['Heritage', 'Temple', 'Knot Theory'],
    svg: (strokeColor) => (
      <svg viewBox="0 0 100 100" width="100%" height="100%">
        <rect width="100" height="100" fill="#f8f8f6" rx="6" />
        <circle cx="50" cy="50" r="38" fill="none" stroke={strokeColor} strokeWidth="1" strokeDasharray="3,3" />
        <path d="M 30 30 Q 50 15 70 30 Q 85 50 70 70 Q 50 85 30 70 Q 15 50 30 30" fill="none" stroke={strokeColor} strokeWidth="1.5" />
        <path d="M 40 40 Q 50 30 60 40 Q 70 50 60 60 Q 50 70 40 60 Q 30 50 40 40" fill="none" stroke="#00b894" strokeWidth="1" />
      </svg>
    )
  },
  {
    id: 'rotational_mandala',
    title: 'Rotational Pulli Mandala',
    type: 'PULLI',
    difficulty: 'Advanced',
    dots: '15×15',
    symmetry: 'D8',
    eulerian: 'Circuit',
    genome: 'KGM.15.PUL.D8.E0-M24R-S98X',
    region: 'Tamil Nadu',
    era: 'Classical',
    crossings: 24,
    tags: ['Mandala', 'Radial', 'Symmetry'],
    svg: (strokeColor) => (
      <svg viewBox="0 0 100 100" width="100%" height="100%">
        <rect width="100" height="100" fill="#f8f8f6" rx="6" />
        <circle cx="50" cy="50" r="35" fill="none" stroke={strokeColor} strokeWidth="1.2" />
        <circle cx="50" cy="50" r="20" fill="none" stroke="#00b894" strokeWidth="1" />
        {[0, 45, 90, 135, 180, 225, 270, 315].map(deg => (
          <line key={deg} x1="50" y1="15" x2="50" y2="85" stroke={strokeColor} strokeWidth="0.6" transform={`rotate(${deg} 50 50)`} />
        ))}
      </svg>
    )
  },
  {
    id: 'celtic_thread',
    title: 'Celtic Thread Grid',
    type: 'SIKKU',
    difficulty: 'Intermediate',
    dots: '9×9',
    symmetry: 'C4',
    eulerian: 'Circuit',
    genome: 'KGM.09.SIK.C4.E1-L9A3-C36W',
    region: 'Kerala',
    era: 'Medieval',
    crossings: 8,
    tags: ['Celtic', 'Eulerian', 'Mono-Stroke'],
    svg: (strokeColor) => (
      <svg viewBox="0 0 100 100" width="100%" height="100%">
        <rect width="100" height="100" fill="#f8f8f6" rx="6" />
        <rect x="25" y="25" width="50" height="50" fill="none" stroke={strokeColor} strokeWidth="1.2" rx="6" />
        <circle cx="50" cy="50" r="15" fill="none" stroke="#00b894" strokeWidth="1.2" />
        <circle cx="25" cy="25" r="1.5" fill="#666660" />
        <circle cx="75" cy="25" r="1.5" fill="#666660" />
        <circle cx="25" cy="75" r="1.5" fill="#666660" />
        <circle cx="75" cy="75" r="1.5" fill="#666660" />
      </svg>
    )
  },
  {
    id: 'madurai_square',
    title: 'Madurai Chariot Square',
    type: 'PADI',
    difficulty: 'Intermediate',
    dots: '7×7',
    symmetry: 'D4',
    eulerian: 'Circuit',
    genome: 'KGM.07.PAD.D4.E1-L7A3-C48Y',
    region: 'Madurai',
    era: 'Medieval',
    crossings: 8,
    tags: ['Chariot', 'Square', 'Symmetry'],
    svg: (strokeColor) => (
      <svg viewBox="0 0 100 100" width="100%" height="100%">
        <rect width="100" height="100" fill="#f8f8f6" rx="6" />
        <circle cx="50" cy="50" r="40" fill="none" stroke="#e8e6e0" strokeWidth="1" strokeDasharray="2,2" />
        <rect x="25" y="25" width="50" height="50" fill="none" stroke={strokeColor} strokeWidth="1.5" />
        <line x1="10" y1="50" x2="90" y2="50" stroke={strokeColor} strokeWidth="1" />
        <line x1="50" y1="10" x2="50" y2="90" stroke={strokeColor} strokeWidth="1" />
        <polygon points="50,25 75,50 50,75 25,50" fill="none" stroke="#00b894" strokeWidth="1.2" />
      </svg>
    )
  },
  {
    id: 'kerala_neli',
    title: 'Kerala Neli Snake Ribbon',
    type: 'SIKKU',
    difficulty: 'Advanced',
    dots: '9×9',
    symmetry: 'D2',
    eulerian: 'Circuit',
    genome: 'KGM.09.SIK.D2.E1-L11A4-C64M',
    region: 'Kerala',
    era: 'Chera Era',
    crossings: 12,
    tags: ['Snake', 'Ribbon', 'Geometric'],
    svg: (strokeColor) => (
      <svg viewBox="0 0 100 100" width="100%" height="100%">
        <rect width="100" height="100" fill="#f8f8f6" rx="6" />
        <path d="M 20 50 C 35 20, 65 20, 80 50 C 65 80, 35 80, 20 50 Z" fill="none" stroke={strokeColor} strokeWidth="1.5" />
        <path d="M 35 50 C 45 35, 55 35, 65 50 C 55 65, 45 65, 35 50 Z" fill="none" stroke="#00b894" strokeWidth="1.2" />
        <line x1="15" y1="50" x2="85" y2="50" stroke={strokeColor} strokeWidth="0.8" strokeDasharray="3,3" />
      </svg>
    )
  },
  {
    id: 'shiva_lingam',
    title: 'Shiva Lingam Matrix',
    type: 'PULLI',
    difficulty: 'Intermediate',
    dots: '5×5',
    symmetry: 'D1',
    eulerian: 'Path',
    genome: 'KGM.05.PUL.D1.E0-M8R2-S32A',
    region: 'Tamil Nadu',
    era: 'Classical',
    crossings: 6,
    tags: ['Temple', 'Sacred', 'Devotional'],
    svg: (strokeColor) => (
      <svg viewBox="0 0 100 100" width="100%" height="100%">
        <rect width="100" height="100" fill="#f8f8f6" rx="6" />
        <path d="M 50 15 C 30 15, 30 55, 50 55 C 70 55, 70 15, 50 15 Z" fill="none" stroke={strokeColor} strokeWidth="1.5" />
        <path d="M 20 55 L 80 55 Q 80 75 50 75 Q 20 75 20 55 Z" fill="none" stroke={strokeColor} strokeWidth="1.2" />
        <line x1="50" y1="55" x2="50" y2="85" stroke="#00b894" strokeWidth="1.5" />
      </svg>
    )
  }
]

export default function Explore() {
  const navigate = useNavigate()
  const location = useLocation()
  const setWorkspaceImage = useStore((state) => state.setWorkspaceImage)
  const runFullAnalysis = useStore((state) => state.runFullAnalysis)

  const [search, setSearch] = useState('')
  const [filterType, setFilterType] = useState('All')
  const [filterDiff, setFilterDiff] = useState('All')
  const [filterEuler, setFilterEuler] = useState('All')
  const [sortBy, setSortBy] = useState('default')
  const [expandedId, setExpandedId] = useState(null)

  useEffect(() => {
    const params = new URLSearchParams(location.search)
    if (params.get('archive') === 'true') {
      setSearch('Chola Dynasty')
    } else if (params.get('hub') === 'true') {
      setSearch('Temple')
    } else if (params.get('similar') === 'true') {
      setSearch('Symmetry')
    }
  }, [location.search])

  const filtered = useMemo(() => {
    let list = [...ALL_PATTERNS]
    if (search) {
      list = list.filter(
        (k) =>
          k.title.toLowerCase().includes(search.toLowerCase()) ||
          k.tags.some((t) => t.toLowerCase().includes(search.toLowerCase()))
      )
    }
    if (filterType !== 'All') {
      list = list.filter((k) => k.type === filterType)
    }
    if (filterDiff !== 'All') {
      list = list.filter((k) => k.difficulty === filterDiff)
    }
    if (filterEuler !== 'All') {
      list = list.filter((k) => k.eulerian === filterEuler)
    }
    if (sortBy === 'crossings') {
      list.sort((a, b) => b.crossings - a.crossings)
    } else if (sortBy === 'title') {
      list.sort((a, b) => a.title.localeCompare(b.title))
    }
    return list
  }, [search, filterType, filterDiff, filterEuler, sortBy])

  const handleOpenInStudio = (pattern) => {
    const mockUrl = `simulated://${pattern.id}_pattern_source`
    const fileName = `${pattern.id}_reconstruction.png`
    setWorkspaceImage(mockUrl, fileName, '1.4 MB')
    runFullAnalysis(mockUrl, fileName)
    navigate('/studio')
  }

  const exportJSON = (pattern) => {
    const data = JSON.stringify(pattern, null, 2)
    const uri = 'data:application/json;charset=utf-8,' + encodeURIComponent(data)
    const a = document.createElement('a')
    a.href = uri
    a.download = `kolam_${pattern.id}_metadata.json`
    a.click()
  }

  return (
    <div style={{ width: '100%' }}>
      {/* Header */}
      <header className="page-header">
        <h1 className="page-title">Explore Patterns</h1>
        <p className="page-subtitle">Browse traditional Kolam designs with full mathematical metadata and structural fingerprints.</p>
      </header>

      {/* Filter Bar */}
      <div className="saas-card" style={{ padding: '1.25rem', marginBottom: '2rem' }}>
        <div style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: '1rem',
          alignItems: 'center'
        }}>
          {/* Search bar */}
          <div style={{ flex: 2, minWidth: '240px', position: 'relative' }}>
            <input
              type="text"
              className="form-input"
              placeholder="Search by name, region, or tags..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{ paddingLeft: '2.25rem' }}
            />
            <Search size={16} style={{ position: 'absolute', left: '0.85rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
          </div>

          {/* Style */}
          <div style={{ flex: 1, minWidth: '130px' }}>
            <select
              className="form-select"
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
            >
              <option value="All">All Styles</option>
              <option value="SIKKU">Sikku (Loop)</option>
              <option value="PADI">Padi (Concentric)</option>
              <option value="PULLI">Pulli (Dotted)</option>
            </select>
          </div>

          {/* Difficulty */}
          <div style={{ flex: 1, minWidth: '130px' }}>
            <select
              className="form-select"
              value={filterDiff}
              onChange={(e) => setFilterDiff(e.target.value)}
            >
              <option value="All">All Difficulties</option>
              <option value="Beginner">Beginner</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced">Advanced</option>
            </select>
          </div>

          {/* Euler */}
          <div style={{ flex: 1, minWidth: '130px' }}>
            <select
              className="form-select"
              value={filterEuler}
              onChange={(e) => setFilterEuler(e.target.value)}
            >
              <option value="All">All Euler Types</option>
              <option value="Circuit">Eulerian Circuit</option>
              <option value="Path">Eulerian Path</option>
            </select>
          </div>

          {/* Sort order */}
          <div style={{ flex: 1, minWidth: '130px' }}>
            <select
              className="form-select"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
            >
              <option value="default">Default Order</option>
              <option value="crossings">Most Crossings</option>
              <option value="title">Alphabetical</option>
            </select>
          </div>

          {/* Count Badge */}
          <span className="tag-pill active-pill" style={{ fontSize: '0.75rem', padding: '0.35rem 0.65rem' }}>
            {filtered.length} matches
          </span>
        </div>
      </div>

      {/* Grid of pattern cards */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(310px, 1fr))',
        gap: '1.5rem'
      }}>
        {filtered.map((pattern) => {
          const isExpanded = expandedId === pattern.id
          return (
            <div key={pattern.id} className="saas-card hoverable explore-card" style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              {/* Auto-generated SVG Thumbnail */}
              <div className="explore-thumbnail-wrap" style={{ width: '280px', height: '280px', margin: '0 auto 1rem auto', overflow: 'hidden', position: 'relative' }}>
                <div style={{ width: '220px', height: '220px' }}>
                  {pattern.svg('var(--primary-accent)')}
                </div>
                <span className="tag-pill active-pill" style={{ position: 'absolute', top: '0.75rem', right: '0.75rem', fontSize: '0.62rem' }}>
                  {pattern.type}
                </span>
              </div>

              {/* Title & Metadata */}
              <h3 className="explore-card-title">{pattern.title}</h3>
              <div className="explore-card-subtitle">
                {pattern.region} · {pattern.era} · Grid: {pattern.dots}
              </div>

              {/* Tags Row */}
              <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap', marginBottom: '0.85rem' }}>
                <span className="tag-pill" style={{
                  fontSize: '0.65rem',
                  backgroundColor: pattern.difficulty === 'Beginner' ? 'var(--secondary-light)' : pattern.difficulty === 'Intermediate' ? 'var(--primary-light)' : 'var(--error-light)',
                  color: pattern.difficulty === 'Beginner' ? 'var(--secondary-accent)' : pattern.difficulty === 'Intermediate' ? 'var(--primary-accent)' : 'var(--error-color)',
                  borderColor: 'transparent'
                }}>
                  {pattern.difficulty}
                </span>
                <span className="tag-pill" style={{ fontSize: '0.65rem' }}>
                  Symmetry: {pattern.symmetry}
                </span>
                <span className="tag-pill success-pill" style={{ fontSize: '0.65rem', borderColor: 'transparent' }}>
                  {pattern.eulerian}
                </span>
              </div>

              {/* Monospace Genome */}
              <div className="explore-genome">
                {pattern.genome}
              </div>

              {/* Expanded details tab */}
              {isExpanded && (
                <div style={{
                  backgroundColor: '#f8f8f6',
                  border: '1px solid var(--border-color)',
                  borderRadius: '6px',
                  padding: '0.75rem',
                  fontSize: '0.78rem',
                  marginBottom: '1rem',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.35rem'
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: 'var(--text-muted)' }}>Topological Crossings</span>
                    <strong style={{ color: 'var(--text-primary)' }}>{pattern.crossings} junctions</strong>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: 'var(--text-muted)' }}>Euler Type</span>
                    <strong style={{ color: 'var(--text-primary)' }}>{pattern.eulerian} Path</strong>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: 'var(--text-muted)' }}>Associated Tags</span>
                    <strong style={{ color: 'var(--text-primary)' }}>{pattern.tags.join(', ')}</strong>
                  </div>
                </div>
              )}

              {/* Footer Buttons */}
              <div className="explore-actions" style={{ marginTop: 'auto', display: 'flex', gap: '0.5rem' }}>
                <button
                  className="btn btn-primary"
                  onClick={() => handleOpenInStudio(pattern)}
                  style={{ flex: 2, padding: '0.45rem', fontSize: '0.82rem' }}
                >
                  Open in Studio
                </button>
                <button
                  className="btn btn-outline"
                  onClick={() => setExpandedId(isExpanded ? null : pattern.id)}
                  style={{ flex: 1, padding: '0.45rem', fontSize: '0.82rem' }}
                >
                  {isExpanded ? 'Less' : 'Details'}
                </button>
                <button
                  className="btn btn-outline"
                  onClick={() => exportJSON(pattern)}
                  style={{ padding: '0.45rem', fontSize: '0.82rem' }}
                  title="Export JSON Metadata"
                >
                  JSON
                </button>
              </div>
            </div>
          )
        })}
      </div>

      {filtered.length === 0 && (
        <div style={{ textAlign: 'center', padding: '5rem 2rem', color: 'var(--text-muted)' }}>
          <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🔍</div>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '0.25rem' }}>No results found</h3>
          <p style={{ fontSize: '0.85rem' }}>Try adjusting your keywords or filtering conditions.</p>
        </div>
      )}
    </div>
  )
}
