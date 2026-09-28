import { useState, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStore } from '../store'
import { Upload, ArrowRight, ShieldCheck, Activity, Award, Compass, FileText } from 'lucide-react'

export default function Dashboard() {
  const user = useStore((state) => state.user)
  const setWorkspaceImage = useStore((state) => state.setWorkspaceImage)
  const runFullAnalysis = useStore((state) => state.runFullAnalysis)
  const fileInputRef = useRef(null)
  const navigate = useNavigate()
  const [isDragActive, setIsDragActive] = useState(false)

  // 4 Quick Stats
  const quickStats = [
    { title: 'Patterns Analyzed', value: '42', icon: Activity, label: 'Lifetime Uploads' },
    { title: 'Average Accuracy', value: '94.8%', icon: Award, label: 'Eulerian Precision' },
    { title: 'Genomes Generated', value: '29', icon: ShieldCheck, label: 'DNA Identifiers' },
    { title: 'Archive Size', value: '2.4 GB', icon: Compass, label: 'Cloud Storage' }
  ]

  // 3 Pre-seeded Sample Patterns
  const samplePatterns = [
    {
      id: 'sikku',
      title: 'Knot-Theoretic Sikku',
      tag: 'SIKKU STYLE',
      fileName: 'sikku_knot_theoretic.png',
      size: '1.2 MB',
      svg: (
        <svg viewBox="0 0 100 100" width="60" height="60" style={{ background: '#f8f8f6', borderRadius: '6px' }}>
          <rect width="100" height="100" fill="#f3f0ff" rx="4" />
          <path d="M 30 30 Q 50 10 70 30 Q 90 50 70 70 Q 50 90 30 70 Q 10 50 30 30 Z" fill="none" stroke="#6c5ce7" strokeWidth="1.5" />
          <circle cx="50" cy="50" r="2" fill="#6c5ce7" />
          <circle cx="30" cy="35" r="1" fill="#666660" /><circle cx="70" cy="35" r="1" fill="#666660" />
          <circle cx="30" cy="65" r="1" fill="#666660" /><circle cx="70" cy="65" r="1" fill="#666660" />
        </svg>
      )
    },
    {
      id: 'mandala',
      title: 'Dihedral D8 Mandala',
      tag: 'DIHEDRAL D8',
      fileName: 'dihedral_d8_mandala.png',
      size: '1.8 MB',
      svg: (
        <svg viewBox="0 0 100 100" width="60" height="60" style={{ background: '#f8f8f6', borderRadius: '6px' }}>
          <rect width="100" height="100" fill="#e6fcf5" rx="4" />
          <circle cx="50" cy="50" r="30" fill="none" stroke="#00b894" strokeWidth="1.2" />
          <rect x="35" y="35" width="30" height="30" fill="none" stroke="#6c5ce7" strokeWidth="1" transform="rotate(45, 50, 50)" />
          <rect x="35" y="35" width="30" height="30" fill="none" stroke="#6c5ce7" strokeWidth="1" />
          <circle cx="50" cy="50" r="2.5" fill="#1a1a1a" />
        </svg>
      )
    },
    {
      id: 'mono',
      title: 'Eulerian Mono-Stroke',
      tag: 'ONE-STROKE',
      fileName: 'eulerian_mono_stroke.png',
      size: '950 KB',
      svg: (
        <svg viewBox="0 0 100 100" width="60" height="60" style={{ background: '#f8f8f6', borderRadius: '6px' }}>
          <rect width="100" height="100" fill="#f3f0ff" rx="4" />
          <path d="M 20 50 L 50 20 L 80 50 L 50 80 Z" fill="none" stroke="#6c5ce7" strokeWidth="1.5" />
          <path d="M 50 20 L 50 80 M 20 50 L 80 50" fill="none" stroke="#00b894" strokeWidth="1" strokeDasharray="2,2" />
          <circle cx="50" cy="50" r="2" fill="#6c5ce7" />
        </svg>
      )
    }
  ]

  const handleFile = (file) => {
    if (file && file.type.startsWith('image/')) {
      const url = URL.createObjectURL(file)
      const sizeStr = (file.size / (1024 * 1024)).toFixed(1) + ' MB'
      setWorkspaceImage(url, file.name, sizeStr)
      runFullAnalysis(url, file.name)
      navigate('/studio')
    }
  }

  const handleFileChange = (e) => {
    const file = e.target.files[0]
    handleFile(file)
  }

  const handleDragOver = (e) => {
    e.preventDefault()
    setIsDragActive(true)
  }

  const handleDragLeave = (e) => {
    e.preventDefault()
    setIsDragActive(false)
  }

  const handleDrop = (e) => {
    e.preventDefault()
    setIsDragActive(false)
    const file = e.dataTransfer.files[0]
    handleFile(file)
  }

  const handleLoadSample = (pattern) => {
    // Generate standard object URL from SVG element or use a simulated template name
    const mockUrl = `simulated://${pattern.id}_pattern_canvas_source`
    setWorkspaceImage(mockUrl, pattern.fileName, pattern.size)
    runFullAnalysis(mockUrl, pattern.fileName)
    navigate('/studio')
  }

  return (
    <div style={{ width: '100%' }}>
      {/* Welcome Header */}
      <header className="page-header" style={{ marginBottom: '2.5rem' }}>
        <h1 className="page-title">Welcome back, {user?.name || 'Scholar'}</h1>
        <p className="page-subtitle">Start a new analysis or continue your digital preservation research.</p>
      </header>

      {/* Quick Stats Grid Row */}
      <section className="stats-grid-row" style={{ marginBottom: '2.5rem' }}>
        {quickStats.map((stat, idx) => {
          const Icon = stat.icon
          return (
            <div key={idx} className="saas-card stats-card-lite" style={{ backgroundColor: '#f8f8f6', border: '1px solid #e8e6e0' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                <span className="stats-label" style={{ textTransform: 'uppercase', letterSpacing: '0.04em' }}>{stat.title}</span>
                <Icon size={16} style={{ color: 'var(--primary-accent)' }} />
              </div>
              <div className="stats-number">{stat.value}</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{stat.label}</div>
            </div>
          )
        })}
      </section>

      {/* Main Analysis Upload Area */}
      <section className="saas-card" style={{ padding: '2.5rem', marginBottom: '3rem' }}>
        <div
          className={`upload-zone ${isDragActive ? 'drag-active' : ''}`}
          onClick={() => fileInputRef.current.click()}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          style={{ padding: '4rem 2rem' }}
        >
          <div className="upload-icon">
            <Upload size={20} />
          </div>
          <h2 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--text-primary)', marginTop: '0.5rem' }}>
            Upload Research Pattern
          </h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', maxWidth: '380px' }}>
            Drag and drop a Kolam or Rangoli photo here, or browse local files
          </p>
          <div style={{ marginTop: '0.5rem' }}>
            <span className="tag-pill success-pill" style={{ fontSize: '0.7rem' }}>
              ResNet-50 Classifiers Active
            </span>
          </div>
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            accept="image/*"
            style={{ display: 'none' }}
          />
        </div>
      </section>

      {/* Or load a sample pattern */}
      <section style={{ marginBottom: '2rem' }}>
        <h3 style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '1rem' }}>
          Or load a sample pattern
        </h3>
        
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1.25rem' }}>
          {samplePatterns.map((pattern) => (
            <div key={pattern.id} className="saas-card hoverable" style={{ display: 'flex', gap: '1.25rem', alignItems: 'center', padding: '1.25rem' }}>
              <div>{pattern.svg}</div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ marginBottom: '0.2rem' }}>
                  <span className="tag-pill active-pill" style={{ fontSize: '0.62rem', padding: '0.1rem 0.35rem' }}>
                    {pattern.tag}
                  </span>
                </div>
                <h4 style={{ fontSize: '0.88rem', fontWeight: 800, color: 'var(--text-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {pattern.title}
                </h4>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{pattern.size}</div>
              </div>
              <button
                className="btn btn-ghost"
                onClick={() => handleLoadSample(pattern)}
                style={{ padding: '0.35rem 0.75rem', fontSize: '0.8rem', border: '1px solid var(--border-color)' }}
              >
                Load
              </button>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
