import { useState, useEffect, useRef, useCallback } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import {
  Play,
  Pause,
  ArrowLeft,
  ArrowRight,
  Download,
  Printer,
  Clock,
  Award,
  HelpCircle,
  Check
} from 'lucide-react'

const SPEEDS = [
  { label: '0.5×', ms: 4000 },
  { label: '1×',   ms: 2000 },
  { label: '2×',   ms: 1000 },
  { label: '3×',   ms: 600  },
]

export default function Tutorial() {
  const location = useLocation()
  const navigate = useNavigate()
  const steps    = location.state?.steps || []

  const [currentStep, setCurrentStep] = useState(0)
  const [isPlaying,   setIsPlaying]   = useState(false)
  const [speedIdx,    setSpeedIdx]    = useState(1)   // default 1× = 2000ms
  const [showAll,     setShowAll]     = useState(false)
  const svgRef = useRef(null)

  const speed = SPEEDS[speedIdx]

  // Auto-play interval
  useEffect(() => {
    if (!isPlaying) return
    const iv = setInterval(() => {
      setCurrentStep(prev => {
        if (prev < steps.length - 1) return prev + 1
        setIsPlaying(false)
        return prev
      })
    }, speed.ms)
    return () => clearInterval(iv)
  }, [isPlaying, steps.length, speed.ms])

  // Keyboard navigation
  const handleKey = useCallback((e) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      setCurrentStep(p => Math.min(p + 1, steps.length - 1))
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      setCurrentStep(p => Math.max(p - 1, 0))
    } else if (e.key === ' ') {
      e.preventDefault()
      setIsPlaying(p => !p)
    }
  }, [steps.length])

  useEffect(() => {
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [handleKey])

  // Export SVG of current step
  const exportSVG = () => {
    if (!svgRef.current) return
    const data = new XMLSerializer().serializeToString(svgRef.current)
    const blob = new Blob([data], { type: 'image/svg+xml;charset=utf-8' })
    const url  = URL.createObjectURL(blob)
    const a    = document.createElement('a')
    a.href     = url
    a.download = `kolam_tutorial_step_${currentStep + 1}.svg`
    a.click()
    URL.revokeObjectURL(url)
  }

  // Export PNG via canvas with clean white background
  const exportPNG = () => {
    if (!svgRef.current) return
    const svgData = new XMLSerializer().serializeToString(svgRef.current)
    const canvas  = document.createElement('canvas')
    canvas.width  = 800
    canvas.height = 800
    const ctx     = canvas.getContext('2d')
    const img     = new Image()
    img.onload    = () => {
      ctx.fillStyle = '#ffffff'
      ctx.fillRect(0, 0, 800, 800)
      ctx.drawImage(img, 0, 0, 800, 800)
      const a    = document.createElement('a')
      a.href     = canvas.toDataURL('image/png')
      a.download = `kolam_tutorial_step_${currentStep + 1}.png`
      a.click()
    }
    img.src = 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(svgData)))
  }

  // Export full JSON sequence
  const exportJSON = () => {
    const uri = 'data:application/json;charset=utf-8,' + encodeURIComponent(
      JSON.stringify({ total_steps: steps.length, steps: steps.map(s => ({ ...s, dots: undefined })) }, null, 2)
    )
    const a    = document.createElement('a')
    a.href     = uri
    a.download = 'kolam_tutorial_sequence.json'
    a.click()
  }

  // Trigger browser print dialog for the print layout
  const handlePrint = () => {
    window.print()
  }

  if (steps.length === 0) {
    return (
      <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '4rem 1rem', textAlign: 'center' }}>
        <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📭</div>
        <h2 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '0.5rem' }}>No Tutorial Data Found</h2>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', maxWidth: '380px', marginBottom: '1.5rem', lineHeight: 1.5 }}>
          Generate a custom pattern or run an AI image analysis first to get an interactive step-by-step tutorial.
        </p>
        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <button className="btn btn-primary" onClick={() => navigate('/generate')}>Create Pattern</button>
          <button className="btn btn-outline" onClick={() => navigate('/studio')}>Analyze Image</button>
        </div>
      </div>
    )
  }

  const dots           = steps.find(s => s.dots)?.dots || []
  const activeStepData = steps[currentStep]
  const progress       = ((currentStep + 1) / steps.length) * 100
  const diffColor      = activeStepData.difficulty === 'Beginner' ? 'var(--secondary-accent)' : activeStepData.difficulty === 'Advanced' ? 'var(--error-color)' : 'var(--primary-accent)'

  // Which steps to render on canvas
  const renderSteps = showAll ? steps : steps.slice(0, currentStep + 1)

  return (
    <div style={{ width: '100%' }}>
      {/* CSS Stylesheet Injector for Print Optimization */}
      <style>{`
        @media print {
          body {
            background: #ffffff !important;
            color: #1a1a1a !important;
          }
          .sidebar, .navbar, .btn, .tutorial-progress-wrap, .page-header, .no-print {
            display: none !important;
          }
          .main-content {
            padding: 0 !important;
            margin: 0 !important;
            width: 100% !important;
          }
          .print-layout {
            display: block !important;
          }
        }
      `}</style>

      {/* ── Standard Screen Layout (Hidden during print) ── */}
      <div className="no-print" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        
        {/* Header */}
        <header className="page-header" style={{ marginBottom: 0 }}>
          <h1 className="page-title">Interactive Tutorial</h1>
          <p className="page-subtitle">Step-by-step drawing sequence · Use keyboard arrow keys (← / →) or Spacebar to navigate</p>
        </header>

        {/* Progress bar */}
        <div className="tutorial-progress-wrap" style={{
          position: 'relative',
          width: '100%',
          height: '24px',
          background: 'var(--surface-bg)',
          border: '1px solid var(--border-color)',
          borderRadius: 'var(--border-radius-tag)',
          overflow: 'hidden',
          display: 'flex',
          alignItems: 'center'
        }}>
          <div className="tutorial-progress-bar" style={{
            position: 'absolute',
            top: 0,
            left: 0,
            bottom: 0,
            width: `${progress}%`,
            background: 'var(--primary-accent)',
            transition: 'width 0.25s cubic-bezier(0.16, 1, 0.3, 1)'
          }} />
          <div className="tutorial-progress-label" style={{
            position: 'relative',
            width: '100%',
            textAlign: 'center',
            fontSize: '0.78rem',
            fontWeight: 800,
            color: progress > 55 ? '#ffffff' : 'var(--text-primary)',
            zIndex: 1,
            mixBlendMode: 'difference'
          }}>
            Step {currentStep + 1} of {steps.length} ({Math.round(progress)}% Draw Progress)
          </div>
        </div>

        {/* 2-Column Split Workspace */}
        <div className="tutorial-layout">

          {/* Left panel - Drawing Assistant details */}
          <div className="saas-card tutorial-instructions" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            
            {/* Step header */}
            <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
              <div className="tutorial-step-num" style={{
                fontSize: '2rem',
                fontWeight: 900,
                color: 'var(--primary-accent)',
                letterSpacing: '-0.03em',
                lineHeight: 1
              }}>
                {String(currentStep + 1).padStart(2, '0')}
              </div>
              <div style={{ minWidth: 0 }}>
                <div style={{ display: 'flex', gap: '0.4rem', marginBottom: '0.2rem', flexWrap: 'wrap' }}>
                  <span className="tag-pill" style={{
                    color: diffColor,
                    backgroundColor: diffColor === 'var(--error-color)' ? 'var(--error-light)' : diffColor === 'var(--secondary-accent)' ? 'var(--secondary-light)' : 'var(--primary-light)',
                    borderColor: 'transparent',
                    fontSize: '0.68rem',
                    padding: '0.1rem 0.4rem'
                  }}>
                    {activeStepData.difficulty}
                  </span>
                  {activeStepData.estimated_time && (
                    <span className="tag-pill" style={{ fontSize: '0.68rem', padding: '0.1rem 0.4rem' }}>
                      <Clock size={10} /> {activeStepData.estimated_time}
                    </span>
                  )}
                </div>
                <h2 style={{ fontSize: '1rem', fontWeight: 800, color: 'var(--text-primary)', margin: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {activeStepData.title}
                </h2>
              </div>
            </div>

            {/* Instruction description */}
            <p style={{ fontSize: '0.9rem', lineHeight: 1.6, color: 'var(--text-secondary)', margin: 0 }}>
              {activeStepData.instruction}
            </p>

            {/* Step lattice dots mini-map scrub list */}
            <div>
              <div style={{ fontSize: '0.7rem', fontWeight: 800, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '0.5rem' }}>
                Lattice Mini-Map Scrub
              </div>
              <div className="tutorial-dots-nav" style={{ display: 'flex', flexWrap: 'wrap', gap: '0.3rem', margin: 0 }}>
                {steps.map((_, i) => (
                  <button
                    key={i}
                    className={`tutorial-dot-btn ${i === currentStep ? 'active' : i < currentStep ? 'completed' : ''}`}
                    onClick={() => setCurrentStep(i)}
                    title={`Step ${i + 1}`}
                    style={{ margin: 0 }}
                  >
                    {i + 1}
                  </button>
                ))}
              </div>
            </div>

            {/* Step navigation buttons */}
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button
                className="btn btn-outline"
                style={{ flex: 1, padding: '0.5rem', fontSize: '0.85rem' }}
                onClick={() => setCurrentStep(p => Math.max(p - 1, 0))}
                disabled={currentStep === 0}
              >
                <ArrowLeft size={14} /> Prev Step
              </button>
              <button
                className="btn btn-primary"
                style={{ flex: 1, padding: '0.5rem', fontSize: '0.85rem' }}
                onClick={() => setCurrentStep(p => Math.min(p + 1, steps.length - 1))}
                disabled={currentStep === steps.length - 1}
              >
                Next Step <ArrowRight size={14} />
              </button>
            </div>

            {/* Playback control widgets */}
            <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
              <button
                className="btn"
                style={{
                  flex: 1,
                  padding: '0.5rem',
                  fontSize: '0.85rem',
                  backgroundColor: isPlaying ? 'var(--error-light)' : 'var(--primary-accent)',
                  color: isPlaying ? 'var(--error-color)' : '#ffffff',
                  border: isPlaying ? '1px solid rgba(214,48,49,0.15)' : 'none',
                  margin: 0
                }}
                onClick={() => setIsPlaying(p => !p)}
              >
                {isPlaying ? <Pause size={14} /> : <Play size={14} fill="white" />}
                <span>{isPlaying ? 'Pause Auto' : 'Auto-Play'}</span>
              </button>

              {/* Speed choices */}
              <div style={{ display: 'flex', gap: '0.2rem' }}>
                {SPEEDS.map((s, i) => (
                  <button
                    key={i}
                    onClick={() => setSpeedIdx(i)}
                    className={`speed-badge ${speedIdx === i ? 'active' : ''}`}
                    style={{ margin: 0, padding: '0.35rem 0.5rem', fontSize: '0.72rem' }}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Toggle show all steps at once */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.65rem 0.85rem', background: 'var(--surface-bg)', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
              <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', fontWeight: 600 }}>Show all steps at once</span>
              <button
                onClick={() => setShowAll(v => !v)}
                style={{
                  width: '38px',
                  height: '20px',
                  borderRadius: '10px',
                  border: 'none',
                  cursor: 'pointer',
                  backgroundColor: showAll ? 'var(--primary-accent)' : 'rgba(0,0,0,0.08)',
                  position: 'relative',
                  transition: 'background 0.2s',
                  padding: 0
                }}
              >
                <span style={{ position: 'absolute', top: '2px', left: showAll ? '20px' : '2px', width: '16px', height: '16px', borderRadius: '50%', background: '#ffffff', transition: 'left 0.2s cubic-bezier(0.16, 1, 0.3, 1)' }} />
              </button>
            </div>

            {/* Exports & Print row */}
            <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '1rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <button
                className="btn btn-outline"
                style={{ width: '100%', padding: '0.5rem', fontSize: '0.85rem', color: 'var(--primary-accent)', borderColor: 'rgba(108,92,231,0.25)', backgroundColor: 'var(--primary-light)' }}
                onClick={handlePrint}
              >
                <Printer size={14} /> Print PDF Blueprint Sheet
              </button>
              
              <div style={{ display: 'flex', gap: '0.4rem' }}>
                <button className="btn btn-outline" style={{ flex: 1, padding: '0.4rem', fontSize: '0.75rem' }} onClick={exportSVG}>SVG</button>
                <button className="btn btn-outline" style={{ flex: 1, padding: '0.4rem', fontSize: '0.75rem' }} onClick={exportPNG}>PNG</button>
                <button className="btn btn-outline" style={{ flex: 1, padding: '0.4rem', fontSize: '0.75rem' }} onClick={exportJSON}>JSON</button>
              </div>
            </div>

            <button
              className="btn btn-outline"
              style={{ width: '100%', fontSize: '0.82rem', padding: '0.45rem' }}
              onClick={() => navigate(-1)}
            >
              ← Return Back
            </button>

          </div>

          {/* Right panel - SVG preview canvas */}
          <div className="canvas-container" style={{ position: 'relative', minHeight: '520px', padding: '2rem', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <svg
              ref={svgRef}
              viewBox="0 0 100 100"
              width="100%"
              height="100%"
              style={{
                maxWidth: '440px',
                aspectRatio: '1',
                backgroundColor: '#ffffff',
                borderRadius: '8px',
                border: '1px solid var(--border-color)',
                boxShadow: 'var(--shadow-subtle)',
                padding: '0.5rem'
              }}
            >
              {/* Dot grid */}
              {dots.map((dot, i) => (
                <circle key={`dot-${i}`} cx={dot.cx} cy={dot.cy} r="1" fill="#999990" />
              ))}

              {/* Render sequential paths */}
              {renderSteps.map((step, si) =>
                step.stroke_paths?.map((pathData, pi) => {
                  const isCurrent = !showAll && si === currentStep
                  return (
                    <path
                      key={`path-${si}-${pi}`}
                      d={pathData}
                      fill="none"
                      stroke={isCurrent ? 'var(--primary-accent)' : 'var(--text-primary)'}
                      strokeOpacity={isCurrent ? 1 : showAll ? 0.75 : 0.28}
                      strokeWidth={isCurrent ? 2.5 : 1.6}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className={isCurrent ? 'animated-path' : ''}
                      style={{ transition: 'stroke 0.2s, stroke-width 0.2s' }}
                    />
                  )
                })
              )}

              {/* Focus target dot inside core vector grid */}
              {!showAll && (
                <circle cx="50" cy="50" r="1.5" fill="var(--primary-accent)" opacity="0.45" />
              )}
            </svg>

            {/* Bottom Monospace Info strip */}
            <div style={{ position: 'absolute', bottom: '1.25rem', left: '1.25rem', padding: '0.35rem 0.75rem', background: 'var(--surface-bg)', border: '1px solid var(--border-color)', borderRadius: '6px', fontSize: '0.72rem', fontFamily: 'var(--font-mono)', fontWeight: 600, color: 'var(--text-secondary)' }}>
              PHASE {currentStep + 1} OF {steps.length} · {Math.round(progress)}% PLOTTED
            </div>
          </div>

        </div>

      </div>

      {/* ── Printable PDF Blueprint Sheets (Hidden by default, shown in @media print) ── */}
      <div className="print-layout" style={{ display: 'none' }}>
        <div style={{ borderBottom: '2px solid #1a1a1a', paddingBottom: '0.75rem', marginBottom: '2rem' }}>
          <h1 style={{ fontSize: '1.6rem', fontWeight: 800, color: '#1a1a1a', margin: 0 }}>Kolam AI Drawing Blueprint</h1>
          <p style={{ fontSize: '0.85rem', color: '#666660', margin: '0.2rem 0 0 0' }}>
            Preserved South Indian Ethnomathematical Art · Step-by-Step Step-Construction Sheet
          </p>
        </div>
        
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '1.5rem' }}>
          {steps.map((step, idx) => {
            const stepDots = steps.find(s => s.dots)?.dots || []
            const stepPaths = steps.slice(0, idx + 1)
            return (
              <div
                key={idx}
                style={{
                  border: '1px solid #e8e6e0',
                  borderRadius: '8px',
                  padding: '1rem',
                  pageBreakInside: 'avoid',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.5rem',
                  background: '#ffffff'
                }}
              >
                <h3 style={{ fontSize: '0.9rem', fontWeight: 800, color: '#1a1a1a', margin: 0 }}>
                  Step {idx + 1}: {step.title} ({step.difficulty})
                </h3>
                <div style={{ display: 'flex', justifyContent: 'center', margin: '0.5rem 0' }}>
                  <svg viewBox="0 0 100 100" width="160" height="160" style={{ background: '#ffffff', border: '1px solid #e8e6e0', borderRadius: '4px' }}>
                    {stepDots.map((dot, di) => (
                      <circle key={`pdot-${di}`} cx={dot.cx} cy={dot.cy} r="1" fill="#999990" />
                    ))}
                    {stepPaths.map((sp, si) =>
                      sp.stroke_paths?.map((path, pi) => (
                        <path
                          key={`ppath-${si}-${pi}`}
                          d={path}
                          fill="none"
                          stroke={si === idx ? '#6c5ce7' : '#1a1a1a'}
                          strokeWidth={si === idx ? 2.5 : 1.5}
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeOpacity={si === idx ? 1 : 0.45}
                        />
                      ))
                    )}
                  </svg>
                </div>
                <p style={{ fontSize: '0.78rem', color: '#666660', margin: 0, lineHeight: 1.45 }}>
                  {step.instruction}
                </p>
              </div>
            )
          })}
        </div>
      </div>

    </div>
  )
}
