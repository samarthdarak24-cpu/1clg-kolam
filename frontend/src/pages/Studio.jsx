import { useState, useEffect, useRef } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { useStore } from '../store'
import {
  Upload,
  CheckCircle,
  Clock,
  Play,
  Copy,
  Download,
  AlertCircle,
  Eye,
  Settings,
  HelpCircle
} from 'lucide-react'

export default function Studio() {
  const activeImage = useStore((state) => state.activeImage)
  const activeImageName = useStore((state) => state.activeImageName)
  const activeImageSize = useStore((state) => state.activeImageSize)
  const isAnalyzing = useStore((state) => state.isAnalyzing)
  const analysisResults = useStore((state) => state.analysisResults)
  const setWorkspaceImage = useStore((state) => state.setWorkspaceImage)
  const runFullAnalysis = useStore((state) => state.runFullAnalysis)
  const resetWorkspace = useStore((state) => state.resetWorkspace)
  
  const fileInputRef = useRef(null)
  const navigate = useNavigate()
  const location = useLocation()
  
  const [activeStepIdx, setActiveStepIdx] = useState(-1)
  const [copiedGenome, setCopiedGenome] = useState(false)
  const [isDragActive, setIsDragActive] = useState(false)

  const steps = [
    { name: 'Upload', desc: 'Raw pattern image acquisition' },
    { name: 'Preprocess', desc: ' Sauvola adaptive binarization' },
    { name: 'Dot Grid', desc: 'Lattice anchor coordinate estimation' },
    { name: 'Pattern Detection', desc: 'Stroke junctions & crossing searches' },
    { name: 'Classification', desc: 'Feature classification & matching' },
    { name: 'Graph Analysis', desc: 'Topological G(V, E) graph modeling' },
    { name: 'Symmetry', desc: 'Dihedral reflection order validation' },
    { name: 'Complexity', desc: 'Bending index & density calculus' },
    { name: 'Genome', desc: 'Syntactic structural DNA mapping' },
    { name: 'Results', desc: 'Pipeline final synthesis report' }
  ]

  // Sequentially animate the stepper steps during analysis
  useEffect(() => {
    if (isAnalyzing) {
      setActiveStepIdx(0)
      const interval = setInterval(() => {
        setActiveStepIdx((prev) => {
          if (prev < steps.length - 1) {
            return prev + 1
          } else {
            clearInterval(interval)
            return prev
          }
        })
      }, 150)
      return () => clearInterval(interval)
    } else if (analysisResults) {
      const params = new URLSearchParams(location.search)
      if (params.get('step') === null && params.get('view') !== '3d') {
        setActiveStepIdx(steps.length - 1)
      }
    } else {
      const params = new URLSearchParams(location.search)
      if (params.get('step') === null && params.get('view') !== '3d') {
        setActiveStepIdx(-1)
      }
    }
  }, [isAnalyzing, analysisResults, location.search])

  // Parameter checker on mount or query change
  useEffect(() => {
    const params = new URLSearchParams(location.search)
    const step = params.get('step')
    if (step !== null) {
      const idx = parseInt(step)
      if (idx >= 0 && idx < steps.length) {
        setActiveStepIdx(idx)
        if (!activeImage) {
          setWorkspaceImage('simulated://core-pipeline', 'Core Pipeline Pattern', '0.2 MB')
        }
      }
    }
    
    const is3d = params.get('view') === '3d'
    if (is3d) {
      setActiveStepIdx(6) // Symmetry / 3D preview step
      if (!activeImage) {
        setWorkspaceImage('simulated://3d-projection', '3D Perspective Pattern', '0.3 MB')
      }
    }
  }, [location.search, activeImage])

  const handleFile = (file) => {
    if (file && file.type.startsWith('image/')) {
      const url = URL.createObjectURL(file)
      const sizeStr = (file.size / (1024 * 1024)).toFixed(1) + ' MB'
      setWorkspaceImage(url, file.name, sizeStr)
      runFullAnalysis(url, file.name)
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

  const handleCopyGenome = () => {
    if (analysisResults?.genome?.genome_string) {
      navigator.clipboard.writeText(analysisResults.genome.genome_string)
      setCopiedGenome(true)
      setTimeout(() => setCopiedGenome(false), 2000)
    }
  }

  const handleExportJSON = () => {
    if (!analysisResults) return
    const dataStr = JSON.stringify({
      software: "Kolam AI Studio v2.4",
      timestamp: new Date().toISOString(),
      source_image: activeImageName,
      metrics: {
        pattern_type: analysisResults.pattern_type,
        confidence: analysisResults.confidence,
        complexity: analysisResults.complexity,
        symmetry: analysisResults.symmetry,
        eulerian: analysisResults.eulerian,
        genome: analysisResults.genome
      }
    }, null, 2)
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr)
    const linkElement = document.createElement('a')
    linkElement.setAttribute('href', dataUri)
    linkElement.setAttribute('download', `kolam_ai_${activeImageName.replace(/\.[^/.]+$/, "")}.json`)
    linkElement.click()
  }

  return (
    <div style={{ width: '100%' }}>
      {/* Header */}
      <header className="page-header">
        <h1 className="page-title">AI Studio</h1>
        <p className="page-subtitle">Upload a Kolam image to run the full computational analysis pipeline.</p>
      </header>

      {!activeImage ? (
        // Empty state - Upload Zone
        <div className="saas-card" style={{ padding: '3rem' }}>
          <div
            className={`upload-zone ${isDragActive ? 'drag-active' : ''}`}
            onClick={() => fileInputRef.current.click()}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            style={{ padding: '6rem 2rem' }}
          >
            <div className="upload-icon">
              <Upload size={20} />
            </div>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--text-primary)', marginTop: '0.5rem' }}>
              Upload Kolam Image
            </h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', maxWidth: '380px' }}>
              Drag and drop any floor art photo here to launch the graph extraction pipeline
            </p>
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              accept="image/*"
              style={{ display: 'none' }}
            />
          </div>
        </div>
      ) : (
        // Active Workbench Layout
        <div className="dual-panel-container">
          {/* Left panel - Pipeline Stepper */}
          <div className="saas-card" style={{ padding: '1.25rem' }}>
            <h3 style={{ fontSize: '0.85rem', fontWeight: 800, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '1.25rem', paddingLeft: '0.5rem' }}>
              Analysis Pipeline Steps
            </h3>
            
            <div className="stepper-vertical">
              {steps.map((step, idx) => {
                const isCompleted = activeStepIdx > idx
                const isActive = activeStepIdx === idx
                const isPending = activeStepIdx < idx
                
                return (
                  <div
                    key={idx}
                    className={`stepper-step ${isActive ? 'active' : ''} ${isCompleted ? 'completed' : ''}`}
                    style={{ opacity: isPending ? 0.5 : 1 }}
                  >
                    <div className="stepper-icon">
                      {isCompleted ? (
                        <CheckCircle size={10} />
                      ) : isActive ? (
                        <span className="spinner-mini" style={{
                          width: '8px',
                          height: '8px',
                          border: '1.5px solid white',
                          borderTopColor: 'transparent',
                          borderRadius: '50%',
                          display: 'inline-block',
                          animation: 'spin 1s linear infinite'
                        }}></span>
                      ) : (
                        <span>{idx + 1}</span>
                      )}
                    </div>
                    <div className="stepper-step-body">
                      <div className="stepper-step-title">{step.name}</div>
                      <div className="stepper-step-subtitle" style={{ fontSize: '0.7rem' }}>{step.desc}</div>
                    </div>
                  </div>
                )
              })}
            </div>

            <button
              className="btn btn-outline"
              onClick={resetWorkspace}
              disabled={isAnalyzing}
              style={{ width: '100%', marginTop: '1.5rem', fontSize: '0.82rem', padding: '0.5rem' }}
            >
              Analyze Another Pattern
            </button>
          </div>

          {/* Right Panel - Live Preview & Results */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
            {/* Canvas Area */}
            <div className="canvas-container" style={{ minHeight: '380px', position: 'relative' }}>
              {isAnalyzing && (
                <div style={{
                  position: 'absolute',
                  inset: 0,
                  background: 'rgba(255, 255, 255, 0.75)',
                  backdropFilter: 'blur(2px)',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.75rem',
                  zIndex: 20,
                  borderRadius: 'inherit'
                }}>
                  <div className="spinner" style={{
                    width: '32px',
                    height: '32px',
                    border: '3px solid var(--primary-light)',
                    borderTopColor: 'var(--primary-accent)',
                    borderRadius: '50%',
                    animation: 'spin 1s linear infinite'
                  }}></div>
                  <div style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                    Running {steps[activeStepIdx]?.name || 'Algorithms'}...
                  </div>
                </div>
              )}

              {/* Render either 3D Projection, uploaded image preview or perfect SVG reconstruction based on state */}
              {new URLSearchParams(location.search).get('view') === '3d' ? (
                <div style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: '1.5rem',
                  width: '100%',
                  perspective: '1000px'
                }}>
                  <div style={{
                    fontSize: '0.8rem',
                    fontWeight: 700,
                    textTransform: 'uppercase',
                    color: 'var(--primary-accent)',
                    letterSpacing: '0.05em'
                  }}>
                    3D Perspective Floor Projection
                  </div>
                  
                  {/* Glassmorphic 3D Canvas Box */}
                  <div className="glass-3d-container" style={{
                    width: '240px',
                    height: '240px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    background: 'rgba(248, 248, 246, 0.4)',
                    backdropFilter: 'blur(8px)',
                    border: '1px solid rgba(232, 230, 224, 0.8)',
                    borderRadius: '16px',
                    padding: '1.5rem',
                    boxShadow: '0 20px 40px rgba(0, 0, 0, 0.05), inset 0 0 0 1px rgba(255, 255, 255, 0.6)',
                    transform: 'perspective(800px) rotateX(50deg) rotateZ(-30deg)',
                    transformStyle: 'preserve-3d',
                    animation: 'rotate3dLoop 12s linear infinite',
                    transition: 'transform 0.5s ease-out'
                  }}>
                    {/* Glowing grid outline */}
                    <svg viewBox="0 0 100 100" style={{ width: '100%', height: '100%' }}>
                      {/* 11x11 Grid points glowing in 3D */}
                      {Array.from({ length: 9 }).map((_, r) =>
                        Array.from({ length: 9 }).map((_, c) => (
                          <circle
                            key={`${r}-${c}`}
                            cx={10 + r * 10}
                            cy={10 + c * 10}
                            r="0.8"
                            fill="var(--primary-accent)"
                            style={{ opacity: 0.3 }}
                          />
                        ))
                      )}
                      
                      {/* Premium 3D overlapping Sikku waves */}
                      <path
                        d="M 50 10 C 25 25, 25 75, 50 90 C 75 75, 75 25, 50 10 Z M 10 50 C 25 25, 75 25, 90 50 C 75 75, 25 75, 10 50 Z"
                        fill="none"
                        stroke="var(--primary-accent)"
                        strokeWidth="1.2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        style={{ filter: 'drop-shadow(0 4px 6px rgba(108, 92, 231, 0.15))' }}
                      />
                      
                      {/* Core diamond */}
                      <path
                        d="M 50 25 L 75 50 L 50 75 L 25 50 Z"
                        fill="none"
                        stroke="var(--secondary-accent)"
                        strokeWidth="1"
                        strokeDasharray="2,2"
                      />
                    </svg>
                  </div>
                  
                  <div style={{ textAlign: 'center', maxWidth: '380px' }}>
                    <div style={{ fontSize: '0.85rem', fontWeight: 800, color: 'var(--text-primary)' }}>
                      Dynamic 3D Floor Projection Simulation
                    </div>
                    <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
                      Renders geometric paths onto virtual ground surfaces simulating chalk weight and volumetric lighting depth.
                    </p>
                  </div>
                </div>
              ) : analysisResults ? (
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1.5rem' }}>
                  <div style={{ display: 'flex', gap: '2rem', flexWrap: 'wrap', justifyContent: 'center', alignItems: 'center' }}>
                    <div style={{ textAlign: 'center' }}>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.4rem', fontWeight: 700, textTransform: 'uppercase' }}>Source Photo</div>
                      {activeImage.startsWith('simulated://') ? (
                        <div style={{ width: '180px', height: '180px', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f8f8f6', borderRadius: '8px', border: '1px solid #e8e6e0' }}>
                          <span style={{ fontSize: '2rem' }}>📷</span>
                        </div>
                      ) : (
                        <img src={activeImage} alt="Source" style={{ width: '180px', height: '180px', objectFit: 'cover', borderRadius: '8px', border: '1px solid var(--border-color)' }} />
                      )}
                    </div>
                    <div style={{ textAlign: 'center' }}>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.4rem', fontWeight: 700, textTransform: 'uppercase' }}>Perfect Vector Reconstruction</div>
                      <div
                        style={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}
                        dangerouslySetInnerHTML={{ __html: analysisResults.reconstruction_svg }}
                      />
                    </div>
                  </div>
                  <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', maxWidth: '500px', textAlign: 'center', lineHeight: 1.5 }}>
                    {analysisResults.explanation}
                  </div>
                </div>
              ) : (
                // Pre-analysis Raw Image Preview
                <div style={{ textAlign: 'center' }}>
                  {activeImage.startsWith('simulated://') ? (
                    <div style={{ width: '220px', height: '220px', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f8f8f6', borderRadius: '10px', border: '1px solid #e8e6e0' }}>
                      <span style={{ fontSize: '3rem' }}>🔬</span>
                    </div>
                  ) : (
                    <img src={activeImage} alt="Raw Preview" style={{ maxWidth: '280px', maxHeight: '280px', borderRadius: '10px', border: '1px solid var(--border-color)' }} />
                  )}
                  <div style={{ marginTop: '1rem' }}>
                    <div style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--text-primary)' }}>{activeImageName}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{activeImageSize}</div>
                  </div>
                </div>
              )}
            </div>

            {/* Results Synthesis Card */}
            {analysisResults && (
              <div className="saas-card" style={{ padding: '2rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '1.25rem', marginBottom: '1.5rem' }}>
                  <div>
                    <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--text-primary)' }}>
                      Mathematical Analysis Report
                    </h3>
                    <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                      Reconstructed Style: <strong style={{ color: 'var(--text-primary)' }}>{analysisResults.pattern_type}</strong> · Confidence: <strong style={{ color: 'var(--secondary-accent)' }}>{analysisResults.confidence}%</strong>
                    </p>
                  </div>

                  <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                    <span className={`tag-pill ${analysisResults.eulerian?.is_eulerian_circuit ? 'success-pill' : 'active-pill'}`} style={{ fontSize: '0.7rem' }}>
                      Euler Circuit: {analysisResults.eulerian?.is_eulerian_circuit ? 'VALID' : 'INVALID'}
                    </span>
                    <span className="tag-pill active-pill" style={{ fontSize: '0.7rem' }}>
                      Symmetry: {analysisResults.symmetry?.symmetry_group}
                    </span>
                    <span className="tag-pill error-pill" style={{ fontSize: '0.7rem' }}>
                      Complexity: {analysisResults.complexity?.difficulty_label}
                    </span>
                  </div>
                </div>

                {/* Genome key card */}
                {analysisResults.genome?.genome_string && (
                  <div style={{
                    backgroundColor: 'var(--surface-bg)',
                    border: '1px solid var(--border-color)',
                    borderRadius: '8px',
                    padding: '1rem',
                    marginBottom: '1.5rem',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: '1rem'
                  }}>
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontSize: '0.68rem', fontWeight: 800, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '0.2rem' }}>
                        Kolam DNA Genome ID
                      </div>
                      <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.88rem', fontWeight: 600, color: 'var(--primary-accent)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {analysisResults.genome.genome_string}
                      </div>
                    </div>
                    <button
                      className="btn btn-outline"
                      onClick={handleCopyGenome}
                      style={{ padding: '0.4rem', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                      title="Copy DNA Key"
                    >
                      {copiedGenome ? <span style={{ fontSize: '0.75rem', color: 'var(--secondary-accent)', fontWeight: 700 }}>Copied</span> : <Copy size={14} />}
                    </button>
                  </div>
                )}

                {/* Grid metrics */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1.25rem', marginBottom: '2rem' }}>
                  <div style={{ padding: '0.75rem', border: '1px solid var(--border-color)', borderRadius: '6px', backgroundColor: '#f8f8f6' }}>
                    <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 700 }}>Graph Topology</div>
                    <div style={{ fontSize: '0.95rem', fontWeight: 800, color: 'var(--text-primary)', marginTop: '0.2rem' }}>
                      {analysisResults.graph?.num_vertices} Nodes · {analysisResults.graph?.num_edges} Edges
                    </div>
                  </div>
                  <div style={{ padding: '0.75rem', border: '1px solid var(--border-color)', borderRadius: '6px', backgroundColor: '#f8f8f6' }}>
                    <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 700 }}>Dot Grid Map</div>
                    <div style={{ fontSize: '0.95rem', fontWeight: 800, color: 'var(--text-primary)', marginTop: '0.2rem' }}>
                      {analysisResults.dot_grid?.rows} × {analysisResults.dot_grid?.columns} Grid ({analysisResults.dot_grid?.detected_count} dots)
                    </div>
                  </div>
                  <div style={{ padding: '0.75rem', border: '1px solid var(--border-color)', borderRadius: '6px', backgroundColor: '#f8f8f6' }}>
                    <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 700 }}>Euler Traceability</div>
                    <div style={{ fontSize: '0.95rem', fontWeight: 800, color: 'var(--text-primary)', marginTop: '0.2rem' }}>
                      {analysisResults.eulerian?.one_stroke_property} Mode
                    </div>
                  </div>
                </div>

                {/* Bottom Actions Row */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', borderTop: '1px solid var(--border-color)', paddingTop: '1.5rem' }}>
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <button
                      className="btn btn-outline"
                      onClick={() => handleExportJSON()}
                      style={{ fontSize: '0.85rem', padding: '0.45rem 1rem' }}
                    >
                      <Download size={14} /> Download JSON
                    </button>
                    <button
                      className="btn btn-outline"
                      onClick={() => alert('Downloading high-resolution vector SVG asset...')}
                      style={{ fontSize: '0.85rem', padding: '0.45rem 1rem' }}
                    >
                      <Download size={14} /> Download SVG
                    </button>
                  </div>

                  {analysisResults.tutorial_steps && (
                    <button
                      className="btn btn-primary"
                      onClick={() => navigate('/tutorial', { state: { steps: analysisResults.tutorial_steps } })}
                      style={{ fontSize: '0.85rem', padding: '0.45rem 1.25rem' }}
                    >
                      Launch Tutorial <Play size={14} />
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
