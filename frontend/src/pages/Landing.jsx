import { Link, useNavigate } from 'react-router-dom'
import { useEffect, useRef, useState } from 'react'
import { useStore } from '../store'
import { ArrowRight, BookOpen, Layers, Star, Sliders, Eye, FileText, ChevronRight, Dna, GitBranch, Award, Compass, Binary } from 'lucide-react'

// Animated count-up hook
function useCountUp(target, duration = 1800, start = false) {
  const [value, setValue] = useState(0)
  useEffect(() => {
    if (!start) return
    let startTime = null
    const step = (timestamp) => {
      if (!startTime) startTime = timestamp
      const progress = Math.min((timestamp - startTime) / duration, 1)
      const eased = 1 - Math.pow(1 - progress, 3) // ease-out cubic
      setValue(Math.floor(eased * target))
      if (progress < 1) requestAnimationFrame(step)
    }
    requestAnimationFrame(step)
  }, [target, duration, start])
  return value
}

// Clean animated geometric Kolam SVG (light purple & teal strokes, no neon, no black bg)
function HeroKolam() {
  return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', width: '100%', maxWidth: '380px' }}>
      <svg viewBox="0 0 200 200" style={{ width: '100%', height: 'auto', background: '#f8f8f6', borderRadius: '12px', border: '1px solid #e8e6e0', padding: '1rem', boxShadow: 'var(--shadow-subtle)' }}>
        <defs>
          <linearGradient id="softGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#f3f0ff" />
            <stop offset="100%" stopColor="#ffffff" />
          </linearGradient>
        </defs>

        <rect width="200" height="200" fill="url(#softGrad)" rx="8" />

        {/* Outer Ring - slow rotation */}
        <g style={{ transformOrigin: '100px 100px', animation: 'spin 50s linear infinite' }}>
          <circle cx="100" cy="100" r="85" fill="none" stroke="#e8e6e0" strokeWidth="1" strokeDasharray="3,5" />
          {[0, 45, 90, 135].map((deg) => (
            <line key={deg} x1="100" y1="10" x2="100" y2="190" stroke="#e8e6e0" strokeWidth="0.5" transform={`rotate(${deg} 100 100)`} />
          ))}
        </g>

        {/* Middle geometric frame */}
        <g style={{ transformOrigin: '100px 100px', animation: 'spin 25s linear infinite reverse' }}>
          <circle cx="100" cy="100" r="62" fill="none" stroke="#6c5ce7" strokeWidth="1" strokeOpacity="0.3" />
          <rect x="50" y="50" width="100" height="100" fill="none" stroke="#00b894" strokeWidth="1" strokeOpacity="0.4" rx="4" />
          <rect x="50" y="50" width="100" height="100" fill="none" stroke="#6c5ce7" strokeWidth="1" strokeOpacity="0.4" rx="4" transform="rotate(45, 100, 100)" />
        </g>

        {/* Inner lotus patterns */}
        <g style={{ transformOrigin: '100px 100px', animation: 'spin 15s linear infinite' }}>
          {[0, 45, 90, 135, 180, 225, 270, 315].map((deg, i) => {
            const rad = (deg * Math.PI) / 180
            const tx = 100 + 40 * Math.cos(rad)
            const ty = 100 + 40 * Math.sin(rad)
            const cx1 = 100 + 26 * Math.cos(rad - 0.28)
            const cy1 = 100 + 26 * Math.sin(rad - 0.28)
            const cx2 = 100 + 26 * Math.cos(rad + 0.28)
            const cy2 = 100 + 26 * Math.sin(rad + 0.28)
            return (
              <path
                key={i}
                d={`M 100 100 C ${cx1} ${cy1}, ${tx} ${ty}, ${tx} ${ty} C ${tx} ${ty}, ${cx2} ${cy2}, 100 100 Z`}
                fill="none"
                stroke={i % 2 === 0 ? '#6c5ce7' : '#00b894'}
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            )
          })}
        </g>

        {/* Center dot grid */}
        <circle cx="100" cy="100" r="5" fill="#6c5ce7" />
        {[80, 120].map((cx) =>
          [80, 120].map((cy) => (
            <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="2" fill="#666660" />
          ))
        )}
      </svg>
    </div>
  )
}

// Custom CSS spin animation if not loaded
const spinAnimation = `
@keyframes spin {
  100% { transform: rotate(360deg); }
}
`

export default function Landing() {
  const navigate = useNavigate()
  const statsRef = useRef(null)
  const [statsVisible, setStatsVisible] = useState(false)
  const user = useStore((state) => state.user)

  // Append keyframe styles once
  useEffect(() => {
    const style = document.createElement('style')
    style.innerHTML = spinAnimation
    document.head.appendChild(style)
    return () => {
      document.head.removeChild(style)
    }
  }, [])

  // Trigger count-up when stats section scrolls into view
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setStatsVisible(true) },
      { threshold: 0.2 }
    )
    if (statsRef.current) observer.observe(statsRef.current)
    return () => observer.disconnect()
  }, [])

  const steps = [
    { label: 'Upload', desc: 'Drop any Kolam photo or temple', icon: '📷' },
    { label: 'Preprocess', desc: 'Binarise + despecle + normalise', icon: '🧹' },
    { label: 'Extract', desc: 'Dot grid + stroke pathway tracing', icon: '🦴' },
    { label: 'Analyse', desc: 'Graph patterns, symmetry, genome', icon: '🔬' },
    { label: 'Teach', desc: 'Step-by-step chalk drawing system', icon: '🎓' },
  ]

  const features = [
    {
      title: 'Kolam Genome Engine',
      desc: 'Generates a unique alphanumeric DNA string encoding symmetry, stroke, and topological fingerprint.',
      icon: Dna
    },
    {
      title: 'Graph-Theoretic Analysis',
      desc: 'Builds an accurate topological graph of connections, nodes, and edge diagrams.',
      icon: GitBranch
    },
    {
      title: 'Symmetry Group Classification',
      desc: 'Classifies patterns into D2–D8 symmetry groups with machine precision.',
      icon: Compass
    },
    {
      title: 'One-Stroke Validator',
      desc: 'Detects Eulerian circuits, validates the Platonic ideal property — "the sacred \'draw without lifting\' test".',
      icon: Award
    },
    {
      title: 'Chalk Guide Generator',
      desc: 'Generates step-by-step chalk guide with numbered dot grids, phase drawings.',
      icon: BookOpen
    },
    {
      title: '3D Floor Processor',
      desc: 'Projects 2D Kolam onto a 3D mesh with texture mapping, shadow mapping, ambient occlusion.',
      icon: Layers
    }
  ]

  const stat1 = useCountUp(94, 1500, statsVisible)
  const stat2 = useCountUp(92, 1500, statsVisible)
  const stat3 = useCountUp(98, 1500, statsVisible)
  const stat4 = useCountUp(2500, 1500, statsVisible)

  const handlePrimaryCTA = () => {
    if (user) {
      navigate('/studio')
    } else {
      navigate('/login')
    }
  }

  const handleSecondaryCTA = () => {
    if (user) {
      navigate('/analytics')
    } else {
      navigate('/login')
    }
  }

  return (
    <div style={{ background: '#ffffff', width: '100%' }}>
      {/* --- HERO SECTION --- */}
      <section style={{ 
        padding: '5rem 2rem 4rem 2rem', 
        maxWidth: '1100px', 
        margin: '0 auto', 
        display: 'grid', 
        gridTemplateColumns: '1.2fr 0.8fr', 
        gap: '3rem', 
        alignItems: 'center' 
      }}>
        <div>
          <div style={{ marginBottom: '1.25rem' }}>
            <span className="tag-pill active-pill" style={{ textTransform: 'uppercase', fontSize: '0.72rem', letterSpacing: '0.05em' }}>
              Research Platform · Active
            </span>
          </div>
          
          <h1 style={{ 
            fontSize: '3.25rem', 
            fontWeight: 800, 
            lineHeight: 1.1, 
            color: 'var(--text-primary)', 
            marginBottom: '1.5rem', 
            letterSpacing: '-0.04em' 
          }}>
            The Mathematics<br />Inside Every Kolam
          </h1>
          
          <p style={{ 
            fontSize: '1.1rem', 
            color: 'var(--text-secondary)', 
            lineHeight: 1.6, 
            marginBottom: '2rem', 
            maxWidth: '560px' 
          }}>
            A computer vision and graph-theoretic framework for automated analysis, reconstruction, and digital preservation of traditional South Indian floor art — built on ethnomathematics research.
          </p>

          <div style={{ display: 'flex', gap: '1rem' }}>
            <button className="btn btn-primary" onClick={handlePrimaryCTA} style={{ fontSize: '0.98rem', padding: '0.75rem 1.75rem' }}>
              Open AI Studio <ArrowRight size={16} />
            </button>
            <button className="btn btn-outline" onClick={handleSecondaryCTA} style={{ fontSize: '0.98rem', padding: '0.75rem 1.75rem' }}>
              View Analytics
            </button>
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'center' }}>
          <HeroKolam />
        </div>
      </section>

      {/* --- STATS BAR --- */}
      <section 
        ref={statsRef}
        style={{ 
          borderTop: '1px solid var(--border-color)', 
          borderBottom: '1px solid var(--border-color)', 
          padding: '2rem 1.5rem', 
          background: '#ffffff',
          width: '100%'
        }}
      >
        <div style={{ 
          maxWidth: '1100px', 
          margin: '0 auto', 
          display: 'grid', 
          gridTemplateColumns: 'repeat(4, 1fr)', 
          textAlign: 'center', 
          gap: '1.5rem' 
        }}>
          <div>
            <div style={{ fontSize: '2.25rem', fontWeight: 800, color: 'var(--primary-accent)', marginBottom: '0.25rem' }}>
              {stat1}%
            </div>
            <div style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', fontWeight: 500 }}>
              Pattern Accuracy
            </div>
          </div>
          <div>
            <div style={{ fontSize: '2.25rem', fontWeight: 800, color: 'var(--primary-accent)', marginBottom: '0.25rem' }}>
              {stat2}%
            </div>
            <div style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', fontWeight: 500 }}>
              One-Stroke Accuracy
            </div>
          </div>
          <div>
            <div style={{ fontSize: '2.25rem', fontWeight: 800, color: 'var(--primary-accent)', marginBottom: '0.25rem' }}>
              {stat3}%
            </div>
            <div style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', fontWeight: 500 }}>
              Precision
            </div>
          </div>
          <div>
            <div style={{ fontSize: '2.25rem', fontWeight: 800, color: 'var(--primary-accent)', marginBottom: '0.25rem' }}>
              {stat4}+
            </div>
            <div style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', fontWeight: 500 }}>
              Research Patterns
            </div>
          </div>
        </div>
      </section>

      {/* --- HOW IT WORKS --- */}
      <section style={{ padding: '5rem 2rem', backgroundColor: '#ffffff', borderBottom: '1px solid var(--border-color)' }}>
        <div style={{ maxWidth: '1100px', margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: '3.5rem' }}>
            <h2 style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '0.5rem' }}>
              How It Works
            </h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.98rem' }}>
              A five-stage computer vision pipeline from raw photo to mathematical analysis
            </p>
          </div>

          <div style={{ 
            display: 'flex', 
            justifyContent: 'space-between', 
            alignItems: 'center', 
            flexWrap: 'wrap', 
            gap: '1.5rem' 
          }}>
            {steps.map((step, idx) => (
              <div key={idx} style={{ 
                flex: 1, 
                minWidth: '160px', 
                textAlign: 'center', 
                padding: '1.5rem', 
                backgroundColor: 'var(--surface-bg)', 
                borderRadius: '8px', 
                border: '1px solid var(--border-color)', 
                position: 'relative' 
              }}>
                <div style={{ fontSize: '2rem', marginBottom: '0.75rem' }}>{step.icon}</div>
                <div style={{ fontSize: '0.92rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '0.25rem' }}>
                  {step.label}
                </div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', lineHeight: 1.4 }}>
                  {step.desc}
                </div>
                
                {idx < steps.length - 1 && (
                  <div className="pipeline-arrow" style={{ 
                    position: 'absolute', 
                    right: '-1.25rem', 
                    top: '50%', 
                    transform: 'translateY(-50%)', 
                    fontSize: '1.25rem', 
                    color: 'var(--text-muted)', 
                    zIndex: 10,
                    pointerEvents: 'none'
                  }}>
                    ➔
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* --- FEATURES GRID --- */}
      <section style={{ padding: '5rem 2rem', backgroundColor: '#f8f8f6', borderBottom: '1px solid var(--border-color)' }}>
        <div style={{ maxWidth: '1100px', margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: '3.5rem' }}>
            <h2 style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '0.5rem' }}>
              Research-Grade Feature Set
            </h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.98rem' }}>
              Every module implements algorithms from the Kolam paper (IIT Pune, 2024)
            </p>
          </div>

          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(3, 1fr)', 
            gap: '1.5rem' 
          }}>
            {features.map((feat, idx) => {
              const Icon = feat.icon
              return (
                <div key={idx} className="saas-card hoverable" style={{ backgroundColor: '#ffffff', display: 'flex', flexDirection: 'column', gap: '0.85rem', padding: '2rem 1.5rem' }}>
                  <div style={{ color: 'var(--primary-accent)', marginBottom: '0.25rem' }}>
                    <Icon size={48} strokeWidth={1.25} />
                  </div>
                  <h3 style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--text-primary)', margin: 0 }}>
                    {feat.title}
                  </h3>
                  <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', lineHeight: 1.5, margin: 0 }}>
                    {feat.desc}
                  </p>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* --- PUBLISHED RESEARCH --- */}
      <section style={{ padding: '5rem 2rem', backgroundColor: '#ffffff' }}>
        <div style={{ maxWidth: '850px', margin: '0 auto' }}>
          <div className="heritage-paper-card">
            <div style={{ marginBottom: '1rem' }}>
              <span className="tag-pill active-pill" style={{ fontSize: '0.72rem' }}>Published Research</span>
            </div>
            
            <h3 style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '1rem', lineHeight: 1.3 }}>
              KolamAI: A Computer Vision, Graph-Theoretic, and Ethnomathematical Framework
            </h3>
            
            <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', lineHeight: 1.6, marginBottom: '1.5rem' }}>
              "Kolam floor art represents a unique convergence of aesthetic expression and graph-theoretic layouts. This paper introduces the KolamAI pipeline to reconstruct hand-drawn threshold lattices, map their graph adjacency topology G(V, E), validate Eulerian circuitry to verify single-stroke continuous flows, and catalog structural parameters into a syntactic DNA database key called the Kolam Genome. Results yield up to 98% Eulerian precision across standard research datasets."
            </p>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
              <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', fontWeight: 600 }}>
                IIT Pune · VIT Pune · Ethnomathematics Lab
              </div>
              <a 
                href="https://arxiv.org" 
                target="_blank" 
                rel="noreferrer" 
                className="btn btn-outline" 
                style={{ padding: '0.35rem 0.85rem', fontSize: '0.8rem', gap: '0.25rem' }}
              >
                View arXiv <FileText size={14} />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* --- FINAL CTA --- */}
      <section style={{ padding: '6rem 2rem', backgroundColor: '#f8f8f6', textAlign: 'center', borderTop: '1px solid var(--border-color)' }}>
        <div style={{ maxWidth: '700px', margin: '0 auto' }}>
          <h2 style={{ fontSize: '2.25rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '0.5rem', letterSpacing: '-0.03em' }}>
            Start Analyzing Your Kolam
          </h2>
          
          <p style={{ color: 'var(--text-secondary)', fontSize: '1rem', marginBottom: '2rem', lineHeight: 1.5 }}>
            Upload any floor art photo and get a complete mathematical analysis in seconds
          </p>

          <button className="btn btn-primary" onClick={handlePrimaryCTA} style={{ fontSize: '1.05rem', padding: '0.85rem 2.25rem' }}>
            Open AI Studio →
          </button>
        </div>
      </section>

      {/* --- FOOTER --- */}
      <footer style={{ 
        padding: '4rem 2rem', 
        backgroundColor: '#ffffff', 
        borderTop: '1px solid var(--border-color)',
        color: 'var(--text-secondary)',
        fontSize: '0.88rem'
      }}>
        <div style={{ 
          maxWidth: '1100px', 
          margin: '0 auto', 
          display: 'grid', 
          gridTemplateColumns: '1.2fr repeat(2, 0.9fr)', 
          gap: '3rem' 
        }}>
          {/* Column 1: Brand details */}
          <div>
            <div style={{ fontWeight: 800, fontSize: '1.35rem', color: 'var(--text-primary)', marginBottom: '0.75rem', letterSpacing: '-0.03em' }}>
              Kolam AI
            </div>
            <div style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', maxWidth: '300px', lineHeight: 1.5, marginBottom: '1rem' }}>
              Computational preservation and graph-theoretic modeling of South Indian traditional doorstep ethnomathematics.
            </div>
            <div style={{ display: 'flex', gap: '0.75rem' }}>
              <span className="tag-pill success-pill" style={{ fontSize: '0.68rem', padding: '0.15rem 0.45rem' }}>
                ResNet Active
              </span>
              <span className="tag-pill active-pill" style={{ fontSize: '0.68rem', padding: '0.15rem 0.45rem' }}>
                IIT Pune © 2024
              </span>
            </div>
          </div>

          {/* Column 2: Platform Links */}
          <div>
            <div style={{ fontWeight: 700, color: 'var(--text-primary)', marginBottom: '1.25rem', fontSize: '0.82rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Platform Core
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
              <Link to="/" style={{ color: 'var(--text-secondary)' }} className="footer-link-premium">Home Portal</Link>
              <Link to="/studio" style={{ color: 'var(--text-secondary)' }} className="footer-link-premium">AI Research Studio</Link>
              <Link to="/analytics" style={{ color: 'var(--text-secondary)' }} className="footer-link-premium">Analytics Dashboard</Link>
              <Link to="/generate" style={{ color: 'var(--text-secondary)' }} className="footer-link-premium">Pattern Generator</Link>
              <Link to="/tutorial" style={{ color: 'var(--text-secondary)' }} className="footer-link-premium">Interactive Tutorial</Link>
            </div>
          </div>

          {/* Column 3: Academic / Research Links */}
          <div>
            <div style={{ fontWeight: 700, color: 'var(--text-primary)', marginBottom: '1.25rem', fontSize: '0.82rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Ethnomathematics
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
              <Link to="/explore?hub=true" style={{ color: 'var(--text-secondary)' }} className="footer-link-premium">Academic Hub</Link>
              <Link to="/explore?archive=true" style={{ color: 'var(--text-secondary)' }} className="footer-link-premium">Digital Heritage Archive</Link>
              <Link to="/explore" style={{ color: 'var(--text-secondary)' }} className="footer-link-premium">Explore Patterns</Link>
              <a href="https://github.com" style={{ color: 'var(--text-secondary)' }} className="footer-link-premium">Open Source Engine</a>
              <a href="https://arxiv.org" style={{ color: 'var(--text-secondary)' }} className="footer-link-premium">arXiv Paper</a>
            </div>
          </div>
        </div>

        <div style={{ 
          maxWidth: '1100px', 
          margin: '1.5rem auto 0 auto', 
          paddingTop: '1.5rem', 
          borderTop: '1px solid var(--border-color)', 
          textAlign: 'center', 
          color: 'var(--text-muted)',
          fontSize: '0.78rem'
        }}>
          © {new Date().getFullYear()} Kolam AI Project. All rights reserved.
        </div>
      </footer>
    </div>
  )
}
