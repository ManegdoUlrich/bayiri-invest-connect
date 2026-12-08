import { useState } from 'react'
import { useNavigate, Link, Navigate } from 'react-router-dom'
import { useAuth } from '@/lib/AuthContext'
import { homeFor } from '@/lib/roleHome'
import { ArrowLeft, ArrowRight, Check, Eye, EyeOff, Mail } from 'lucide-react'

const HERO_IMG = "https://d8j0ntlcm91z4.cloudfront.net/user_3Ecsq627sStwKzm5HgcVNMBPKAy/hf_20261102_231909_7e626f56-7232-44de-b0c2-bcc0bc859ec0.png"

export default function Register() {
  const { register, isAuthenticated, user } = useAuth()
  const navigate = useNavigate()
  const [form, setForm]     = useState({ fullName: '', email: '', password: '', confirm: '' })
  const [error, setError]   = useState(null)
  const [loading, setLoading] = useState(false)
  const [confirmed, setConfirmed] = useState(false)
  const [registeredEmail, setRegisteredEmail] = useState('')
  const [showPwd, setShowPwd] = useState(false)

  if (isAuthenticated && user) {
    return <Navigate to={homeFor(user)} replace />
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError(null)
    if (form.password !== form.confirm) return setError('Les mots de passe ne correspondent pas')
    if (form.password.length < 8) return setError('Le mot de passe doit contenir au moins 8 caractères')
    setLoading(true)
    try {
      await register(form.email, form.password, form.fullName)
      setRegisteredEmail(form.email)
      setConfirmed(true)
    } catch (err) {
      setError(err.message || 'Une erreur est survenue')
    } finally {
      setLoading(false)
    }
  }

  const set = (field) => (e) => setForm(f => ({ ...f, [field]: e.target.value }))

  // ── Confirmation email ──────────────────────────────────────────
  if (confirmed) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#F7F6F2', padding: '40px 24px' }}>
        <div style={{ width: '100%', maxWidth: 400, textAlign: 'center' }}>
          <div style={{ width: 64, height: 64, borderRadius: '50%', background: '#EFEEE9', border: '1px solid #DDDDD8', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 28px' }}>
            <Mail size={26} color="#0A0A0A" />
          </div>
          <h2 style={{ fontFamily: 'var(--font-heading)', fontWeight: 700, fontSize: '1.75rem', color: '#0A0A0A', letterSpacing: '-0.02em', marginBottom: 10 }}>Compte créé !</h2>
          <p style={{ fontSize: 15, color: '#5A5A54', lineHeight: 1.65, marginBottom: 6 }}>
            Un email de confirmation a été envoyé à
          </p>
          <p style={{ fontSize: 15, fontWeight: 600, color: '#0A0A0A', marginBottom: 12 }}>{registeredEmail}</p>
          <p style={{ fontSize: 13, color: '#6A6A64', marginBottom: 36 }}>
            Vérifiez votre boîte de réception (et vos spams). Vous pouvez continuer sans confirmer votre email.
          </p>
          <button
            onClick={() => navigate('/onboarding', { replace: true })}
            style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 8, padding: '14px 32px', borderRadius: 8, background: '#0A0A0A', color: 'white', fontSize: 15, fontWeight: 700, border: 'none', cursor: 'pointer', width: '100%' }}
          >
            Continuer la configuration <ArrowRight size={16} />
          </button>
        </div>
      </div>
    )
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
            <p style={{ fontSize: 11, letterSpacing: '0.14em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.8)', marginBottom: 16 }}>
              Diaspora · Investissement · Burkina Faso
            </p>
            <h2 className="auth-title" style={{ fontFamily: 'var(--font-heading)', fontWeight: 700, fontSize: 'clamp(1.6rem, 2vw, 2.4rem)', color: 'white', lineHeight: 1.1, letterSpacing: '-0.02em', marginBottom: 20, textShadow: '0 2px 24px rgba(0,0,0,0.25)' }}>
              Votre projet commence ici
            </h2>
            <p style={{ fontSize: 16, color: 'rgba(255,255,255,0.88)', textShadow: '0 1px 12px rgba(0,0,0,0.35)', lineHeight: 1.7, maxWidth: 400 }}>
              Inscription gratuite. Agent dédié. Suivi photo en temps réel. Contrats sécurisés.
            </p>
            <div style={{ marginTop: 36, display: 'flex', flexDirection: 'column', gap: 12 }}>
              {['Aucun frais caché', 'Agent certifié sur le terrain', 'Contrats vérifiés juridiquement'].map((t, i) => (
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
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '40px 24px', overflowY: 'auto' }}>
        {/* Mobile logo */}
        <Link to="/" style={{ textDecoration: 'none', marginBottom: 32 }}>
          <img src="https://media.base44.com/images/public/69d849ec4fe9ac315bfd5840/9fa7d583d_Logo_transparent.png" alt="Bayiri Invest" style={{ height: 32, display: 'block' }} />
        </Link>

        <div style={{ width: '100%', maxWidth: 400 }}>
          <Link to="/login" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 13, color: '#6A6A64', textDecoration: 'none', marginBottom: 28 }}
            onMouseEnter={e => e.currentTarget.style.color = '#0A0A0A'}
            onMouseLeave={e => e.currentTarget.style.color = '#6A6A64'}>
            <ArrowLeft size={14} /> Retour à la connexion
          </Link>

          <h1 style={{ fontFamily: 'var(--font-heading)', fontWeight: 700, fontSize: '1.75rem', color: '#0A0A0A', letterSpacing: '-0.02em', marginBottom: 6 }}>
            Créer un compte
          </h1>
          <p style={{ fontSize: 15, color: '#5A5A54', marginBottom: 32 }}>
            Rejoignez la diaspora qui investit au pays
          </p>

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {[
              { label: 'Nom complet', field: 'fullName', type: 'text', placeholder: 'Jean Dupont' },
              { label: 'Email', field: 'email', type: 'email', placeholder: 'votre@email.com' },
            ].map(({ label, field, type, placeholder }) => (
              <div key={field}>
                <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#3A3A36', marginBottom: 7 }}>{label}</label>
                <input
                  type={type}
                  placeholder={placeholder}
                  value={form[field]}
                  onChange={set(field)}
                  required
                  autoFocus={field === 'fullName'}
                  style={{ width: '100%', padding: '12px 14px', borderRadius: 8, background: 'white', border: '1px solid #DDDDD8', color: '#0A0A0A', fontSize: 15, outline: 'none', boxSizing: 'border-box', transition: 'border-color 0.15s' }}
                  onFocus={e => e.target.style.borderColor = '#6A6A64'}
                  onBlur={e => e.target.style.borderColor = '#DDDDD8'}
                />
              </div>
            ))}

            <div>
              <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#3A3A36', marginBottom: 7 }}>Mot de passe</label>
              <div style={{ position: 'relative' }}>
                <input
                  type={showPwd ? 'text' : 'password'}
                  placeholder="8 caractères minimum"
                  value={form.password}
                  onChange={set('password')}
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

            <div>
              <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#3A3A36', marginBottom: 7 }}>Confirmer le mot de passe</label>
              <input
                type="password"
                placeholder="••••••••"
                value={form.confirm}
                onChange={set('confirm')}
                required
                style={{ width: '100%', padding: '12px 14px', borderRadius: 8, background: 'white', border: '1px solid #DDDDD8', color: '#0A0A0A', fontSize: 15, outline: 'none', boxSizing: 'border-box', transition: 'border-color 0.15s' }}
                onFocus={e => e.target.style.borderColor = '#6A6A64'}
                onBlur={e => e.target.style.borderColor = '#DDDDD8'}
              />
            </div>

            {error && (
              <div style={{ background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.25)', borderRadius: 8, padding: '10px 14px', fontSize: 14, color: '#B42318' }}>
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 8, padding: '14px', borderRadius: 8, background: '#0A0A0A', color: 'white', fontSize: 15, fontWeight: 700, border: 'none', cursor: loading ? 'not-allowed' : 'pointer', opacity: loading ? 0.7 : 1, transition: 'opacity 0.15s', marginTop: 4 }}
              onMouseEnter={e => { if (!loading) e.currentTarget.style.opacity = '0.88' }}
              onMouseLeave={e => { e.currentTarget.style.opacity = loading ? '0.7' : '1' }}
            >
              {loading ? 'Création…' : <><span>Créer mon compte</span> <ArrowRight size={16} /></>}
            </button>
          </form>

          <p style={{ textAlign: 'center', fontSize: 14, color: '#6A6A64', marginTop: 24 }}>
            Déjà un compte ?{' '}
            <Link to="/login" style={{ color: '#0A0A0A', fontWeight: 600, textDecoration: 'none' }}>Se connecter</Link>
          </p>

          <p style={{ textAlign: 'center', fontSize: 12, color: '#8A8A84', marginTop: 16, lineHeight: 1.6 }}>
            En créant un compte, vous acceptez nos{' '}
            <Link to="/cgu" style={{ color: '#5A5A54', textDecoration: 'underline' }}>CGU</Link>
            {' '}et nos{' '}
            <Link to="/mentions-legales" style={{ color: '#5A5A54', textDecoration: 'underline' }}>mentions légales</Link>.
          </p>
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
