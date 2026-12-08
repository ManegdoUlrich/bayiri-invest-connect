// Page d'accueil de chaque rôle après connexion
export const homeFor = (user) => {
  if (!user) return '/login'
  if (user.role === 'admin') return '/admin'
  if (user.role === 'agent') return '/agent'
  if (user.role === 'partner') return '/partner'
  return '/dashboard'
}
