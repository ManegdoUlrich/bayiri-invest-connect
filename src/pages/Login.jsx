import { useState } from 'react'
import { useNavigate, Link, Navigate } from 'react-router-dom'
import { useAuth } from '@/lib/AuthContext'
import { homeFor } from '@/lib/roleHome'
import { ArrowRight, Check, Eye, EyeOff } from 'lucide-react'

const HERO_IMG = "https://d8j0ntlcm91z4.cloudfront.net/user_3Ecsq627sStwKzm5HgcVNMBPKAy/hf_20261102_231909_7e626f56-7232-44de-b0c2-bcc0bc859ec0.png"

export default function Login() {
  const { login, isAuthenticated, user } = useAuth()
  const navigate = useNavigate()
  const [form, setForm]     = useState({ email: '', password: '' })
  const [error, setError]   = useState(null)
  const [loading, setLoading] = useState(false)
  const [showPwd, setShowPwd] = useState(false)

  if (isAuthenticated && user) {
    return <Navigate to={homeFor(user)} replace />
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError(null)
    setLoading(true)
    try {
      const u = await login(form.email, form.password)
      const dest = u.onboardingComplete === false && u.role === 'client'
        ? '/onboarding'
        : homeFor(u)
      navigate(dest, { replace: true })
    } catch (err) {
      setError(err.message || 'Email ou mot de passe incorrect')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', background: '#F7F6F2' }}>

      {/* ── Panneau gauche, branding ── */}
      <div style={{ display: 'none', flex: '0 0 48%', position: 'relative', overflow: 'hidden' }} className="auth-left">
        <div style={{ position: 'absolute', inset: 0, backgroundImage: `url('${HERO_IMG}')`, backgroundSize: 'cover', backgroundPosition: 'center 30%' }} />
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(0,0,0,0.3) 0%, rgba(0,0,0,0.5) 45%, rgba(0,0,0,0.62) 100%)' }} />
        <div style={{ position: 'relative', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: '48px 52px' }}>
          <Link to="/" style={{ textDecoration: 'none' }}>
            <img src="https://media.base44.com/images/public/69d849ec4fe9ac315bfd5840/9fa7d583d_Logo_transparent.png" alt="Bayiri Invest" style={{ height: 36, filter: 'brightness(10)' }} />
          </Link>
          <div>
            <p style={{ fontSize: 11, letterSpacing: '0.14em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.8)', marginBottom: 16, fontFamily: 'var(--font-heading)' }}>
              Diaspora · Investissement · Burkina Faso
            </p>
            <h2 className="auth-title" style={{ fontFamily: 'var(--font-heading)', fontWeight: 700, fontSize: 'clamp(1.6rem, 2vw, 2.4rem)', color: 'white', lineHeight: 1.1, letterSpacing: '-0.02em', marginBottom: 20, textShadow: '0 2px 24px rgba(0,0,0,0.25)' }}>
              Investissez au pays en confiance
            </h2>
            <p style={{ fontSize: 16, color: 'rgba(255,255,255,0.88)', textShadow: '0 1px 12px rgba(0,0,0,0.35)', lineHeight: 1.7, maxWidth: 400 }}>
              Agents certifiés, suivi en temps réel et contrats sécurisés : tout ce qu'il faut pour investir depuis l'étranger.
            </p>
            <div style={{ marginTop: 36, display: 'flex', flexDirection: 'column', gap: 12 }}>
              {['Notaire et juriste partenaires', 'Suivi photo de votre chantier', 'Accès à vos documents à tout moment'].map((t, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div style={{ width: 20, height: 20, borderRadius: '50%', background: 'rgba(255,255,255,0.18)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <Check size={12} color="white" strokeWidth={3} />
                  </div>
                  <span style={{ fontSize: 14, color: 'rgba(255,255,255,0.88)', textShadow: '0 1px 12px rgba(0,0,0,0.35)' }}>{t}</span>
                </div>
              ))}
            </div>
          </div>
          <p style={{ fontSize: 12, color: 'rgba(255,255,255,0.7)' }}>© 2026 Bayiri Invest</p>
        </div>
      </div>

      {/* ── Panneau droit, formulaire ── */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '40px 24px', position: 'relative' }}>
        {/* Mobile logo */}
        <Link to="/" style={{ textDecoration: 'none', marginBottom: 32 }}>
          <img src="https://media.base44.com/images/public/69d849ec4fe9ac315bfd5840/9fa7d583d_Logo_transparent.png" alt="Bayiri Invest" style={{ height: 32, display: 'block' }} />
        </Link>

        <div style={{ width: '100%', maxWidth: 400 }}>
          <h1 style={{ fontFamily: 'var(--font-heading)', fontWeight: 700, fontSize: '1.75rem', color: '#0A0A0A', letterSpacing: '-0.02em', marginBottom: 6 }}>
            Bon retour
          </h1>
          <p style={{ fontSize: 15, color: '#5A5A54', marginBottom: 36 }}>
            Connectez-vous à votre espace Bayiri
          </p>

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {/* Email */}
            <div>
              <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#3A3A36', marginBottom: 7, letterSpacing: '0.01em' }}>
                Email
              </label>
              <input
                type="email"
                placeholder="votre@email.com"
                value={form.email}
                onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                required
                autoFocus
                style={{ width: '100%', padding: '12px 14px', borderRadius: 8, background: 'white', border: '1px solid #DDDDD8', color: '#0A0A0A', fontSize: 15, outline: 'none', boxSizing: 'border-box', transition: 'border-color 0.15s' }}
                onFocus={e => e.target.style.borderColor = '#6A6A64'}
                onBlur={e => e.target.style.borderColor = '#DDDDD8'}
              />
            </div>

            {/* Mot de passe */}
            <div>
              <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', marginBottom: 7 }}>
                <label style={{ fontSize: 13, fontWeight: 600, color: '#3A3A36', letterSpacing: '0.01em' }}>
                  Mot de passe
                </label>
                <Link to="/forgot-password" style={{ fontSize: 13, color: '#5A5A54', textDecoration: 'underline', textUnderlineOffset: 3 }}>
                  Mot de passe oublié ?
                </Link>
              </div>
              <div style={{ position: 'relative' }}>
                <input
                  type={showPwd ? 'text' : 'password'}
                  placeholder="••••••••"
                  value={form.password}
                  onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
                  required
                  style={{ width: '100%', padding: '12px 42px 12px 14px', borderRadius: 8, background: 'white', border: '1px solid #DDDDD8', color: '#0A0A0A', fontSize: 15, outline: 'none', boxSizing: 'border-box', transition: 'border-color 0.15s' }}
                  onFocus={e => e.target.style.borderColor = '#6A6A64'}
                  onBlur={e => e.target.style.borderColor = '#DDDDD8'}
                />
                <button type="button" onClick={() => setShowPwd(v => !v)} style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#6A6A64', display: 'flex' }}>
                  {showPwd ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </div>

            {error && (
              <div style={{ background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.25)', borderRadius: 8, padding: '10px 14px', fontSize: 14, color: '#B42318' }}>
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 8, padding: '14px', borderRadius: 8, background: '#0A0A0A', color: 'white', fontSize: 15, fontWeight: 700, border: 'none', cursor: loading ? 'not-allowed' : 'pointer', opacity: loading ? 0.7 : 1, transition: 'opacity 0.15s, transform 0.15s', marginTop: 4 }}
              onMouseEnter={e => { if (!loading) e.currentTarget.style.opacity = '0.88' }}
              onMouseLeave={e => { e.currentTarget.style.opacity = loading ? '0.7' : '1' }}
            >
              {loading ? 'Connexion…' : <><span>Se connecter</span> <ArrowRight size={16} /></>}
            </button>
          </form>

          <p style={{ textAlign: 'center', fontSize: 14, color: '#6A6A64', marginTop: 28 }}>
            Pas encore de compte ?{' '}
            <Link to="/register" style={{ color: '#0A0A0A', fontWeight: 600, textDecoration: 'none' }}
              onMouseEnter={e => e.target.style.opacity = '0.7'}
              onMouseLeave={e => e.target.style.opacity = '1'}>
              Créer un compte
            </Link>
          </p>

          <div style={{ display: 'flex', justifyContent: 'center', gap: 16, marginTop: 20 }}>
            {[{ to: '/cgu', label: 'CGU' }, { to: '/mentions-legales', label: 'Mentions légales' }].map(l => (
              <Link key={l.to} to={l.to} style={{ fontSize: 12, color: '#8A8A84', textDecoration: 'none' }}
                onMouseEnter={e => e.target.style.color = '#5A5A54'}
                onMouseLeave={e => e.target.style.color = '#8A8A84'}>
                {l.label}
              </Link>
            ))}
          </div>
        </div>
      </div>

      <style>{`
        @media (min-width: 768px) {
          .auth-left { display: flex !important; }
        }
        .auth-title { text-wrap: balance; }
        @media (min-width: 1280px) {
          .auth-title { white-space: nowrap; }
        }
      `}</style>
    </div>
  )
}
