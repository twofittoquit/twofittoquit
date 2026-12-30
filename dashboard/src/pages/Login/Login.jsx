import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Eye, EyeOff, Lock, Mail, Award } from 'lucide-react'
import { useAuth } from '../../context/AuthContext.jsx'
import useSettings, { whatsappLink } from '../../hooks/useSettings.js'
import styles from './Login.module.css'

export default function Login() {
  const [form, setForm] = useState({ email: '', password: '' })
  const [showPass, setShowPass] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { login, sessionError } = useAuth()
  const navigate = useNavigate()
  const cfg = useSettings()
  const helpHref = whatsappLink(cfg)

  const [attempts, setAttempts] = useState(0)
  const [lockedUntil, setLockedUntil] = useState(0)
  const [now, setNow] = useState(Date.now())

  useEffect(() => {
    if (!lockedUntil) return
    const id = setInterval(() => {
      const t = Date.now()
      setNow(t)
      if (t >= lockedUntil) { setLockedUntil(0); setAttempts(0); clearInterval(id) }
    }, 500)
    return () => clearInterval(id)
  }, [lockedUntil])

  const secondsLeft = lockedUntil > now ? Math.ceil((lockedUntil - now) / 1000) : 0

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }))
    setError('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (secondsLeft > 0) return
    if (!form.email || !form.password) {
      setError('Please enter email and password')
      return
    }
    setLoading(true)
    try {
      await login(form.email, form.password)
      navigate('/')
    } catch (err) {
      const next = attempts + 1
      setAttempts(next)
      if (next >= 5) {
        setLockedUntil(Date.now() + 60000)
        setNow(Date.now())
        setError('Too many failed attempts. Try again in a minute.')
      } else {
        setError('Invalid email or password. Please try again.')
      }
    }
    setLoading(false)
  }

  return (
    <main className={styles.page}>
      <section className={styles.visual} aria-hidden="true">
        <div className={styles.head}>
          <p className={styles.eyebrow}>Tara & Sushila Thapa</p>
          <h2 className={styles.visualTitle}>Never too late <span>to start running.</span></h2>
        </div>
        <div className={styles.bento}>
          <div className={`${styles.tile} ${styles.a}`}><img src="/login/19739.webp" alt="" /></div>
          <div className={`${styles.tile} ${styles.b}`}>
            <img src="/login/53354.webp" alt="" />
            <span className={styles.badge}><Award size={14} /> Fit India Champions</span>
          </div>
          <div className={`${styles.tile} ${styles.c}`}><img src="/login/92467.webp" alt="" /></div>
        </div>
      </section>

      <div className={styles.strip} aria-hidden="true">
        <div className={styles.track}>
          {Array.from({ length: 18 }, (_, i) => ['19739', '53354', '92467'][i % 3]).map((n, i) => (
            <img key={i} src={`/login/${n}.webp`} alt="" className={i % 2 ? styles.low : ''} />
          ))}
        </div>
      </div>

      <section className={styles.formSide}>
      <div className={styles.card}>
        {/* Logo */}
        <div className={styles.logoWrap}>
          <img
            src="/logo.png"
            alt="Two Fit to Quit"
            className={styles.logo}
            onError={(e) => {
              e.target.style.display = 'none';
              const parent = e.target.parentElement;
              if (parent && !parent.querySelector(`.${styles.fallbackText}`)) {
                const text = document.createElement('span');
                text.className = styles.fallbackText;
                text.innerText = 'Two Fit to Quit';
                parent.appendChild(text);
              }
            }}
          />
        </div>

        <h1 className={styles.heading}>Welcome Back</h1>
        <p className={styles.sub}>Login to access your running course</p>

        {error && (
          <div className={styles.errorBox}>{error}</div>
        )}

        {sessionError && (
          <div className={styles.errorBox}>{sessionError}</div>
        )}

        <form className={styles.form} onSubmit={handleSubmit} noValidate>
          {/* Email */}
          <div className={styles.field}>
            <label className={styles.label}>Email Address</label>
            <div className={styles.inputWrap}>
              <Mail size={16} className={styles.inputIcon} />
              <input
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                placeholder="Enter your email"
                className={styles.input}
                autoComplete="email"
              />
            </div>
          </div>

          {/* Password */}
          <div className={styles.field}>
            <label className={styles.label}>Password</label>
            <div className={styles.inputWrap}>
              <Lock size={16} className={styles.inputIcon} />
              <input
                type={showPass ? 'text' : 'password'}
                name="password"
                value={form.password}
                onChange={handleChange}
                placeholder="Enter your password"
                className={styles.input}
                autoComplete="current-password"
              />
              <button
                type="button"
                className={styles.eyeBtn}
                onClick={() => setShowPass(!showPass)}
                aria-label="Toggle password"
              >
                {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            className={styles.submitBtn}
            disabled={loading || secondsLeft > 0}
          >
            {loading ? <span className={styles.spinner} /> : 'Login to Dashboard'}
          </button>
        </form>

        {helpHref && (
          <p className={styles.helpText}>
            Having trouble? Contact us on{' '}
            <a href={helpHref} className={styles.link} target="_blank" rel="noopener noreferrer">
              WhatsApp
            </a>
          </p>
        )}
      </div>
      </section>
    </main>
  )
}
