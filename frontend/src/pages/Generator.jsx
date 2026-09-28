import { useState, useEffect, useRef } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { Sliders, HelpCircle, Download, Play, ToggleLeft, ToggleRight } from 'lucide-react'

// ── Stroke complexity score (mirrors paper Eq. 17) ──────────────────────────
function computeComplexity(steps, gridSize, complexity) {
  const L = steps.reduce((acc, s) => acc + (s.stroke_paths?.length || 0), 0)
  const N = steps.length
  const D = Math.floor(gridSize / 2)
  const complexityFactor = complexity === 'Simple' ? 1.0 : complexity === 'Complex' ? 1.8 : 1.3
  return Math.round((0.01 * L * 100 + 1.5 * N + 2.0 * D) * complexityFactor)
}

export default function Generator() {
  const [gridSize, setGridSize] = useState(5)
  const [styleType, setStyleType] = useState('Padi')
  const [complexity, setComplexity] = useState('Medium')
  const [strokeColor, setStrokeColor] = useState('#6c5ce7')
  const [strokeWidth, setStrokeWidth] = useState(1.5)
  const [showDots, setShowDots] = useState(true)
  const [generatedSteps, setGeneratedSteps] = useState([])
  const [dotsList, setDotsList] = useState([])
  const [animating, setAnimating] = useState(false)
  const [animStep, setAnimStep] = useState(-1)
  
  const svgRef = useRef(null)
  const navigate = useNavigate()
  const location = useLocation()

  useEffect(() => {
    const params = new URLSearchParams(location.search)
    const style = params.get('style')
    if (style) {
      const validStyles = ['Padi', 'Sikku', 'Pulli', 'Neli']
      const matched = validStyles.find(s => s.toLowerCase() === style.toLowerCase())
      if (matched) {
        setStyleType(matched)
      }
    }
  }, [location.search])

  useEffect(() => {
    generatePattern()
  }, [gridSize, styleType, complexity])

  // Auto-animate on generate
  useEffect(() => {
    if (generatedSteps.length === 0) return
    setAnimating(true)
    setAnimStep(0)
    let i = 0
    const iv = setInterval(() => {
      i++
      if (i >= generatedSteps.length) {
        clearInterval(iv)
        setAnimating(false)
        setAnimStep(-1)
      } else {
        setAnimStep(i)
      }
    }, 500)
    return () => clearInterval(iv)
  }, [generatedSteps])

  const generatePattern = () => {
    const N = parseInt(gridSize)
    const S = 80 / (N - 1)
    const dots = []
    for (let r = 0; r < N; r++) {
      for (let c = 0; c < N; c++) {
        dots.push({ cx: 10 + c * S, cy: 10 + r * S })
      }
    }
    setDotsList(dots)

    const steps = []

    if (styleType === 'Padi') {
      const layersCount = Math.floor(N / 2) + 1
      const ctr = 50
      const offset = S
      const step1Paths = layersCount > 1
        ? [`M ${ctr} ${ctr - offset} L ${ctr + offset} ${ctr} L ${ctr} ${ctr + offset} L ${ctr - offset} ${ctr} Z`]
        : [`M ${ctr - 5} ${ctr - 5} L ${ctr + 5} ${ctr - 5} L ${ctr + 5} ${ctr + 5} L ${ctr - 5} ${ctr + 5} Z`]
      steps.push({
        step: 1,
        title: 'Center Foundation',
        instruction: 'Draw the central diamond connecting the core dots surrounding the origin.',
        dots,
        difficulty: 'Beginner',
        estimated_time: '1 min',
        stroke_paths: step1Paths
      })
      for (let l = 1; l < layersCount; l++) {
        const dist = l * S
        steps.push({
          step: l + 1,
          title: `Layer ${l} Frame`,
          instruction: `Add the concentric square frame at layer depth ${l}.`,
          difficulty: 'Beginner',
          estimated_time: '1 min',
          stroke_paths: [`M ${50 - dist} ${50 - dist} L ${50 + dist} ${50 - dist} L ${50 + dist} ${50 + dist} L ${50 - dist} ${50 + dist} Z`]
        })
        if (50 + dist + S / 2 <= 95) {
          steps.push({
            step: l + 2,
            title: `Layer ${l} Diamond`,
            instruction: `Draw the outer diamond framing at layer ${l}.`,
            difficulty: 'Medium',
            estimated_time: '1.5 min',
            stroke_paths: [`M 50 ${50 - dist - S / 2} L ${50 + dist + S / 2} 50 L 50 ${50 + dist + S / 2} L ${50 - dist - S / 2} 50 Z`]
          })
        }
      }
    } else if (styleType === 'Pulli' || styleType === 'Neli') {
      steps.push({
        step: 1,
        title: 'Core Foundation Circle',
        instruction: 'Generate the base dot grid and draw a central circle path.',
        dots,
        difficulty: 'Beginner',
        estimated_time: '1 min',
        stroke_paths: [`M 50 45 A 5 5 0 1 1 50 55 A 5 5 0 1 1 50 45`]
      })
      const petalsCount = 8
      const maxR = 38
      const angleStep = (2 * Math.PI) / petalsCount
      for (let i = 0; i < petalsCount / 2; i++) {
        const paths = []
        for (const offset of [0, Math.PI]) {
          const theta = i * angleStep + offset
          const tx = 50 + maxR * Math.cos(theta)
          const ty = 50 + maxR * Math.sin(theta)
          const cxa = 50 + (maxR / 1.8) * Math.cos(theta - 0.25)
          const cya = 50 + (maxR / 1.8) * Math.sin(theta - 0.25)
          const cxb = 50 + (maxR / 1.8) * Math.cos(theta + 0.25)
          const cyb = 50 + (maxR / 1.8) * Math.sin(theta + 0.25)
          paths.push(`M 50 50 C ${cxa} ${cya}, ${tx} ${ty}, ${tx} ${ty} C ${tx} ${ty}, ${cxb} ${cyb}, 50 50 Z`)
        }
        steps.push({
          step: i + 2,
          title: `Symmetric Petals ${i + 1}`,
          instruction: `Draw symmetric lotus petals at ${Math.round(i * angleStep * 180 / Math.PI)}° and opposite.`,
          difficulty: 'Medium',
          estimated_time: '1.5 min',
          stroke_paths: paths
        })
      }
      steps.push({
        step: steps.length + 1,
        title: 'Outer Border Ring',
        instruction: 'Draw an elegant ring connecting all outer petal tips.',
        difficulty: 'Medium',
        estimated_time: '1 min',
        stroke_paths: [`M 50 ${50 - maxR} A ${maxR} ${maxR} 0 1 1 50 ${50 + maxR} A ${maxR} ${maxR} 0 1 1 50 ${50 - maxR}`]
      })
    } else {
      // Sikku / Interlaced
      steps.push({
        step: 1,
        title: 'Dot Matrix Setup',
        instruction: 'Prepare the dot matrix and draw the core bounding ring.',
        dots,
        difficulty: 'Beginner',
        estimated_time: '1 min',
        stroke_paths: [`M 50 20 A 30 30 0 1 1 50 80 A 30 30 0 1 1 50 20`]
      })
      const vPaths = [], hPaths = []
      for (let col = 1; col < N; col += 2) {
        const x = 10 + col * S - S / 2
        let p = `M ${x} 10 `
        for (let row = 0; row < N; row++) {
          const y = 10 + row * S
          p += `Q ${x + (row % 2 === 0 ? S / 3 : -S / 3)} ${y + S / 2} ${x} ${y + S} `
        }
        vPaths.push(p)
      }
      for (let row = 1; row < N; row += 2) {
        const y = 10 + row * S - S / 2
        let p = `M 10 ${y} `
        for (let col = 0; col < N; col++) {
          const x = 10 + col * S
          p += `Q ${x + S / 2} ${y + (col % 2 === 0 ? S / 3 : -S / 3)} ${x + S} ${y} `
        }
        hPaths.push(p)
      }
      steps.push({
        step: 2,
        title: 'Vertical Waves Weave',
        instruction: 'Trace vertical weaving splines looping between dot rows.',
        difficulty: 'Advanced',
        estimated_time: '2 mins',
        stroke_paths: vPaths
      })
      steps.push({
        step: 3,
        title: 'Horizontal Waves Intersect',
        instruction: 'Intersect with horizontal weaving splines between dot columns.',
        difficulty: 'Advanced',
        estimated_time: '2 mins',
        stroke_paths: hPaths
      })
    }
    setGeneratedSteps(steps)
  }

  // Export SVG
  const exportSVG = () => {
    if (!svgRef.current) return
    const data = new XMLSerializer().serializeToString(svgRef.current)
    const blob = new Blob([data], { type: 'image/svg+xml;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `kolam_${styleType.toLowerCase()}_${gridSize}x${gridSize}.svg`
    a.click()
    URL.revokeObjectURL(url)
  }

  // Export PNG via canvas with clean white background
  const exportPNG = () => {
    if (!svgRef.current) return
    const svgData = new XMLSerializer().serializeToString(svgRef.current)
    const canvas = document.createElement('canvas')
    canvas.width = 800
    canvas.height = 800
    const ctx = canvas.getContext('2d')
    const img = new Image()
    img.onload = () => {
      ctx.fillStyle = '#ffffff'
      ctx.fillRect(0, 0, 800, 800)
      ctx.drawImage(img, 0, 0, 800, 800)
      const a = document.createElement('a')
      a.href = canvas.toDataURL('image/png')
      a.download = `kolam_${styleType.toLowerCase()}_${gridSize}x${gridSize}.png`
      a.click()
    }
    img.src = 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(svgData)))
  }

  // Export JSON
  const exportJSON = () => {
    const payload = {
      style: styleType,
      gridSize,
      complexity,
      steps: generatedSteps.map(s => ({ ...s, dots: undefined })),
      complexity_score: complexityScore,
      generated_at: new Date().toISOString(),
    }
    const uri = 'data:application/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(payload, null, 2))
    const a = document.createElement('a')
    a.href = uri
    a.download = `kolam_${styleType.toLowerCase()}_${gridSize}x${gridSize}.json`
    a.click()
  }

  const complexityScore = computeComplexity(generatedSteps, gridSize, complexity)
  const difficultyLabel = complexityScore < 40 ? 'Beginner' : complexityScore < 70 ? 'Intermediate' : 'Advanced'
  const difficultyColor = difficultyLabel === 'Beginner' ? 'var(--secondary-accent)' : difficultyLabel === 'Intermediate' ? 'var(--primary-accent)' : 'var(--error-color)'

  const colorSwatches = [
    { name: 'teal', value: '#00b894' },
    { name: 'blue', value: '#0984e3' },
    { name: 'purple', value: '#6c5ce7' },
    { name: 'coral', value: '#e17055' },
    { name: 'green', value: '#2ecc71' },
    { name: 'gold', value: '#f1c40f' },
    { name: 'black', value: '#1a1a1a' }
  ]

  const visibleSteps = animStep >= 0 ? generatedSteps.slice(0, animStep + 1) : generatedSteps

  return (
    <div style={{ width: '100%' }}>
      {/* Page Header */}
      <header className="page-header">
        <h1 className="page-title">Create Custom Pattern</h1>
        <p className="page-subtitle">Design mathematically perfect traditional South Indian floor art with live SVG rendering.</p>
      </header>

      <div className="dual-panel-container">
        {/* Left Side: Parameters Panel */}
        <div className="saas-card" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1.25rem', backgroundColor: '#f8f8f6', borderColor: '#e8e6e0' }}>
          <h2 style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--primary-accent)', letterSpacing: '-0.02em', margin: 0 }}>
            Pattern Parameters
          </h2>

          {/* Grid Size */}
          <div className="form-group" style={{ margin: 0 }}>
            <label className="form-label">Grid Dimensions</label>
            <select
              className="form-select"
              value={gridSize}
              onChange={(e) => setGridSize(parseInt(e.target.value))}
            >
              <option value="3">3 × 3 Grid Matrix</option>
              <option value="5">5 × 5 Grid Matrix</option>
              <option value="7">7 × 7 Grid Matrix</option>
              <option value="9">9 × 9 Grid Matrix</option>
              <option value="11">11 × 11 Grid Matrix</option>
            </select>
          </div>

          {/* Style dropdown */}
          <div className="form-group" style={{ margin: 0 }}>
            <label className="form-label">Kolam Style</label>
            <select
              className="form-select"
              value={styleType}
              onChange={(e) => setStyleType(e.target.value)}
            >
              <option value="Padi">Padi (Concentric Squares)</option>
              <option value="Sikku">Sikku (Interlaced Loops)</option>
              <option value="Pulli">Pulli (Dotted Star)</option>
              <option value="Neli">Neli (Curved Splines)</option>
            </select>
          </div>

          {/* Complexity factor */}
          <div className="form-group" style={{ margin: 0 }}>
            <label className="form-label">Complexity Factor</label>
            <select
              className="form-select"
              value={complexity}
              onChange={(e) => setComplexity(e.target.value)}
            >
              <option value="Simple">Simple</option>
              <option value="Standard">Standard</option>
              <option value="Complex">Complex</option>
              <option value="Research Grade">Research Grade</option>
            </select>
          </div>

          {/* Visual Controls Section */}
          <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '1.25rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <h3 style={{ fontSize: '0.72rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-muted)', margin: 0 }}>
              Visual Controls
            </h3>

            {/* Stroke Color */}
            <div className="form-group" style={{ margin: 0 }}>
              <label className="form-label">Stroke Color</label>
              <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap', alignItems: 'center' }}>
                {colorSwatches.map((color) => (
                  <button
                    key={color.name}
                    onClick={() => setStrokeColor(color.value)}
                    style={{
                      width: '24px',
                      height: '24px',
                      borderRadius: '50%',
                      backgroundColor: color.value,
                      border: strokeColor === color.value ? '2px solid var(--text-primary)' : '1px solid var(--border-color)',
                      cursor: 'pointer',
                      boxShadow: strokeColor === color.value ? '0 0 6px rgba(0,0,0,0.1)' : 'none',
                      transition: 'transform 0.1s'
                    }}
                    title={color.name}
                  />
                ))}
              </div>
            </div>

            {/* Stroke Width Slider */}
            <div className="form-group" style={{ margin: 0 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <label className="form-label" style={{ margin: 0 }}>Stroke Width</label>
                <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-secondary)' }}>{strokeWidth}px</span>
              </div>
              <input
                type="range"
                min="0.5"
                max="4"
                step="0.5"
                value={strokeWidth}
                onChange={(e) => setStrokeWidth(parseFloat(e.target.value))}
                style={{ width: '100%', accentColor: 'var(--primary-accent)', cursor: 'pointer', marginTop: '0.25rem' }}
              />
            </div>

            {/* Show Dot Grid Toggle Switch */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', margin: 0 }}>
              <label className="form-label" style={{ margin: 0 }}>Show Dot Grid</label>
              <button
                onClick={() => setShowDots(prev => !prev)}
                style={{
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  color: showDots ? 'var(--primary-accent)' : 'var(--text-muted)',
                  display: 'flex',
                  alignItems: 'center'
                }}
              >
                {showDots ? <ToggleRight size={28} /> : <ToggleLeft size={28} />}
              </button>
            </div>
          </div>

          {/* Complexity Score Card (styled light / accent-toned) */}
          <div style={{
            backgroundColor: '#ffffff',
            border: '1px solid var(--border-color)',
            borderRadius: '10px',
            padding: '1rem',
            boxShadow: 'var(--shadow-subtle)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center'
          }}>
            <div>
              <div style={{ fontSize: '0.68rem', fontWeight: 800, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                Complexity Score
              </div>
              <div style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--text-primary)', letterSpacing: '-0.02em', marginTop: '0.1rem' }}>
                {complexityScore}
              </div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <span className="tag-pill active-pill" style={{
                backgroundColor: difficultyColor === 'var(--error-color)' ? 'var(--error-light)' : difficultyColor === 'var(--secondary-accent)' ? 'var(--secondary-light)' : 'var(--primary-light)',
                color: difficultyColor,
                borderColor: 'transparent',
                fontSize: '0.72rem',
                padding: '0.2rem 0.5rem'
              }}>
                {difficultyLabel}
              </span>
              <div style={{ fontSize: '0.7rem', color: 'var(--text-secondary)', marginTop: '0.25rem', fontWeight: 600 }}>
                {generatedSteps.length} steps · {dotsList.length} dots
              </div>
            </div>
          </div>

          {/* Launch Step-by-Step Tutorial */}
          <button
            className="btn btn-primary"
            style={{ width: '100%', padding: '0.65rem' }}
            onClick={() => navigate('/tutorial', { state: { steps: generatedSteps } })}
          >
            Launch Step-by-Step Tutorial <Play size={14} fill="white" />
          </button>

          {/* Download buttons row */}
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button className="btn btn-outline" style={{ flex: 1, padding: '0.45rem', fontSize: '0.8rem' }} onClick={exportSVG}>
              <Download size={12} /> SVG
            </button>
            <button className="btn btn-outline" style={{ flex: 1, padding: '0.45rem', fontSize: '0.8rem' }} onClick={exportPNG}>
              <Download size={12} /> PNG
            </button>
            <button className="btn btn-outline" style={{ flex: 1, padding: '0.45rem', fontSize: '0.8rem' }} onClick={exportJSON}>
              <Download size={12} /> JSON
            </button>
          </div>
        </div>

        {/* Right Side: Pattern Preview Canvas */}
        <div className="canvas-container" style={{ position: 'relative', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: '2rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%', marginBottom: '1.5rem' }}>
            <h3 style={{ fontSize: '0.95rem', fontWeight: 800, color: 'var(--text-primary)', margin: 0 }}>
              Live SVG Preview
            </h3>
            {animating && (
              <span className="tag-pill success-pill" style={{ fontSize: '0.68rem', padding: '0.15rem 0.45rem' }}>
                Animating Strokes...
              </span>
            )}
          </div>

          {/* SVG Frame */}
          <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', width: '100%' }}>
            <svg
              ref={svgRef}
              viewBox="0 0 100 100"
              width="100%"
              height="100%"
              style={{
                maxWidth: '320px',
                aspectRatio: '1',
                backgroundColor: '#ffffff',
                borderRadius: '8px',
                border: '1px solid var(--border-color)',
                boxShadow: 'var(--shadow-subtle)',
                padding: '0.5rem'
              }}
            >
              {/* Dot lattice */}
              {showDots && dotsList.map((dot, i) => (
                <circle key={`dot-${i}`} cx={dot.cx} cy={dot.cy} r="1" fill="#999990" />
              ))}

              {/* Rendering paths */}
              {visibleSteps.map((step, si) =>
                step.stroke_paths?.map((path, pi) => {
                  const isCurrent = animStep >= 0 && si === animStep
                  return (
                    <path
                      key={`path-${si}-${pi}`}
                      d={path}
                      fill="none"
                      stroke={strokeColor}
                      strokeWidth={strokeWidth}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className={isCurrent ? 'animated-path' : ''}
                      style={{
                        transition: 'stroke 0.25s, stroke-width 0.25s'
                      }}
                    />
                  )
                })
              )}
            </svg>
          </div>

          <div style={{ borderTop: '1px solid var(--border-color)', width: '100%', paddingTop: '1rem', marginTop: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
            <span>Style: <strong>{styleType}</strong></span>
            <span>Grid: <strong>{gridSize} × {gridSize}</strong></span>
            <span>Drawing steps: <strong>{generatedSteps.length}</strong></span>
          </div>
        </div>
      </div>
    </div>
  )
}
