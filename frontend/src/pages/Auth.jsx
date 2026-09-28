import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStore } from '../store'

export default function Auth() {
  const [isLogin, setIsLogin] = useState(true)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [name, setName] = useState('')
  const [error, setError] = useState('')

  const loginStore = useStore((state) => state.login)
  const signupStore = useStore((state) => state.signup)
  const authError = useStore((state) => state.authError)
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (!email || !password) {
      setError('Please fill in email and password.')
      return
    }

    if (isLogin) {
      const success = await loginStore(email, password)
      if (success) {
        navigate('/dashboard')
      }
    } else {
      if (!name) {
        setError('Please provide your name.')
        return
      }
      if (password !== confirmPassword) {
        setError('Passwords do not match.')
        return
      }
      const success = await signupStore(email, password, name)
      if (success) {
        navigate('/dashboard')
      }
    }
  }

  const handleGoogleLogin = async () => {
    // Mock Google Login
    const success = await loginStore('google.scholar@domain.edu', 'google_mock_pass_123')
    if (success) {
      navigate('/dashboard')
    }
  }

  return (
    <div style={{
      display: 'flex',
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      padding: '3rem 1.5rem',
      backgroundColor: '#ffffff',
      minHeight: 'calc(100vh - 65px)'
    }}>
      <div className="saas-card" style={{
        width: '100%',
        maxWidth: '420px',
        backgroundColor: '#f8f8f6',
        borderColor: '#e8e6e0',
        borderRadius: '12px',
        padding: '2.5rem 2rem',
        boxShadow: 'var(--shadow-subtle)'
      }}>
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <div style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '0.25rem', letterSpacing: '-0.03em' }}>
            Kolam AI
          </div>
          <h2 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-secondary)' }}>
            {isLogin ? 'Welcome back' : 'Create your account'}
          </h2>
        </div>

        <form onSubmit={handleSubmit}>
          {!isLogin && (
            <div className="form-group">
              <label className="form-label">Full Name</label>
              <input
                type="text"
                className="form-input"
                placeholder="Dr. Rajesh Kumar"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
          )}

          <div className="form-group">
            <label className="form-label">Email Address</label>
            <input
              type="email"
              className="form-input"
              placeholder="name@university.edu"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Password</label>
            <input
              type="password"
              className="form-input"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          {!isLogin && (
            <div className="form-group">
              <label className="form-label">Confirm Password</label>
              <input
                type="password"
                className="form-input"
                placeholder="••••••••"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
              />
            </div>
          )}

          {(error || authError) && (
            <div className="tag-pill error-pill" style={{
              display: 'block',
              textAlign: 'center',
              textTransform: 'none',
              padding: '0.5rem',
              width: '100%',
              marginBottom: '1rem',
              fontWeight: 500,
              fontSize: '0.82rem'
            }}>
              {error || authError}
            </div>
          )}

          <button
            type="submit"
            className="btn btn-primary"
            style={{ width: '100%', padding: '0.7rem', fontSize: '0.95rem', marginTop: '0.5rem' }}
          >
            {isLogin ? 'Login' : 'Create Account'}
          </button>
        </form>

        <div style={{ display: 'flex', alignItems: 'center', margin: '1.5rem 0', color: 'var(--text-muted)' }}>
          <div style={{ flex: 1, height: '1px', backgroundColor: 'var(--border-color)' }}></div>
          <span style={{ padding: '0 0.75rem', fontSize: '0.78rem', fontWeight: 600, textTransform: 'uppercase' }}>or</span>
          <div style={{ flex: 1, height: '1px', backgroundColor: 'var(--border-color)' }}></div>
        </div>

        <button
          onClick={handleGoogleLogin}
          className="btn btn-outline"
          style={{
            width: '100%',
            backgroundColor: '#ffffff',
            borderColor: '#e8e6e0',
            color: 'var(--text-primary)',
            fontSize: '0.88rem',
            padding: '0.65rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '0.5rem'
          }}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
            <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
            <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22c-.87-2.6-2.87-4.53-6.16-4.53z" fill="#FBBC05" />
            <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" fill="#EA4335" />
          </svg>
          Continue with Google
        </button>

        <div style={{ marginTop: '2rem', display: 'flex', flexDirection: 'column', gap: '0.5rem', textAlign: 'center', fontSize: '0.85rem' }}>
          <a
            href="#toggle-auth"
            onClick={(e) => { e.preventDefault(); setIsLogin(!isLogin); setError(''); }}
            style={{ color: 'var(--primary-accent)', fontWeight: 600 }}
          >
            {isLogin ? "Don't have an account? Sign up" : 'Already have an account? Login'}
          </a>
          {isLogin && (
            <a href="#forgot" style={{ color: 'var(--text-secondary)' }}>
              Forgot password?
            </a>
          )}
        </div>
      </div>
    </div>
  )
}
