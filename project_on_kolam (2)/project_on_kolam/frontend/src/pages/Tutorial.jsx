import { useState, useEffect, useRef } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'

export default function Tutorial() {
  const location = useLocation()
  const navigate = useNavigate()
  const steps = location.state?.steps || []
  
  const [currentStep, setCurrentStep] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)
  const svgRef = useRef(null)

  useEffect(() => {
    let interval;
    if (isPlaying) {
      interval = setInterval(() => {
        setCurrentStep((prev) => {
          if (prev < steps.length - 1) return prev + 1;
          setIsPlaying(false);
          return prev;
        })
      }, 2000);
    }
    return () => clearInterval(interval);
  }, [isPlaying, steps.length]);

  const downloadSVG = () => {
    if (!svgRef.current) return;
    const svgData = new XMLSerializer().serializeToString(svgRef.current);
    const blob = new Blob([svgData], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `kolam-step-${currentStep + 1}.svg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  if (steps.length === 0) {
    return (
      <div className="app-container" style={{ textAlign: 'center', paddingTop: '5rem' }}>
        <h2>No tutorial data found.</h2>
        <button className="btn" onClick={() => navigate('/')}>Return Home</button>
      </div>
    )
  }

  // Get dots from step 1 (or any step that defines them)
  const dots = steps.find(s => s.dots)?.dots || []
  const activeStepData = steps[currentStep]

  const handleNext = () => {
    if (currentStep < steps.length - 1) setCurrentStep(prev => prev + 1)
  }

  const handlePrev = () => {
    if (currentStep > 0) setCurrentStep(prev => prev - 1)
  }

  return (
    <div className="app-container">
      <header className="header" style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '2.5rem' }}>Interactive Tutorial</h1>
        <p>Step-by-step drawing sequence</p>
      </header>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '2rem' }}>
        {/* Left Panel: Instructions */}
        <div className="glass-panel" style={{ height: 'fit-content' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.5rem', alignItems: 'center' }}>
            <span style={{ color: 'var(--text-muted)' }}>Step {currentStep + 1} of {steps.length}</span>
            <span style={{ fontSize: '0.8rem', background: 'rgba(245,158,11,0.1)', color: 'var(--accent-color)', padding: '4px 10px', borderRadius: '12px' }}>
              {activeStepData.difficulty} ({activeStepData.estimated_time})
            </span>
          </div>
          
          <h2 style={{ marginBottom: '1rem', color: 'var(--primary-color)' }}>{activeStepData.title}</h2>
          <p style={{ fontSize: '1.1rem', lineHeight: 1.6 }}>{activeStepData.instruction}</p>

          <div style={{ display: 'flex', gap: '1rem', marginTop: '2rem' }}>
            <button className="btn" style={{ background: 'rgba(255,255,255,0.1)' }} onClick={handlePrev} disabled={currentStep === 0}>Previous</button>
            <button className="btn" style={{ flex: 1 }} onClick={handleNext} disabled={currentStep === steps.length - 1}>Next Step</button>
          </div>
          
          <div style={{ marginTop: '1rem' }}>
            <button className="btn" style={{ width: '100%', background: isPlaying ? 'var(--accent-color)' : 'var(--primary-color)' }} onClick={() => setIsPlaying(!isPlaying)}>
              {isPlaying ? 'Pause Auto-Play ⏸️' : 'Start Auto-Play ▶️'}
            </button>
          </div>
          
          <button className="btn" style={{ width: '100%', marginTop: '1rem', background: 'transparent', border: '1px solid var(--glass-border)' }} onClick={() => navigate('/')}>
            Back to Dashboard
          </button>
        </div>

        {/* Right Panel: SVG Canvas */}
        <div className="canvas-container">
          <button 
            className="btn" 
            style={{ position: 'absolute', top: '1rem', right: '1rem', padding: '0.5rem 1.8rem', fontSize: '0.85rem', background: 'rgba(6, 182, 212, 0.15)', border: '1px solid rgba(6, 182, 212, 0.3)', marginTop: 0 }}
            onClick={downloadSVG}
          >
            Download SVG 📥
          </button>
          <svg ref={svgRef} viewBox="0 0 100 100" width="100%" height="100%" style={{ maxWidth: '500px' }}>
            {/* 1. Draw Dots (only if we are on or past step 1) */}
            {dots.map((dot, i) => (
              <circle key={`dot-${i}`} cx={dot.cx} cy={dot.cy} r="1.5" fill="var(--text-muted)" />
            ))}
            
            {/* 2. Draw all paths up to current step */}
            {steps.slice(0, currentStep + 1).map((step, stepIndex) => (
              step.stroke_paths?.map((pathData, pathIndex) => {
                const isCurrentStep = stepIndex === currentStep;
                return (
                  <path 
                    key={`path-${stepIndex}-${pathIndex}`} 
                    d={pathData} 
                    fill="none" 
                    stroke={isCurrentStep ? "var(--primary-color)" : "var(--accent-color)"} 
                    strokeOpacity={isCurrentStep ? "1" : "0.4"}
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className={isCurrentStep ? "animated-path" : ""}
                  />
                )
              })
            ))}
          </svg>
        </div>
      </div>
    </div>
  )
}
