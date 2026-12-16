import { api } from './client'

export const paymentsApi = {
  list:   ()         => api.get('/payments'),
  create: (data)     => api.post('/payments', data),
  update: (id, data) => api.patch(`/payments/${id}`, data),
  delete: (id)       => api.delete(`/payments/${id}`),

  // Appels de fonds
  forProject:   (projectId)  => api.get(`/payments?projectId=${encodeURIComponent(projectId)}`),
  request:      (data)       => api.post('/payments/requests', data),
  fromSchedule: (projectId)  => api.post('/payments/requests/from-schedule', { projectId }),
  declare:      (id, reference) => api.post(`/payments/${id}/declare`, { reference }),
  confirm:      (id)         => api.post(`/payments/${id}/confirm`),
  reject:       (id, note)   => api.post(`/payments/${id}/reject`, { note }),

  // Stripe Checkout — crée une session et retourne l'URL de redirection
  stripeCheckout: (paymentId, successUrl, cancelUrl) =>
    api.post('/payments/stripe/checkout', { paymentId, successUrl, cancelUrl }),

  // Portail Stripe — permet au client de gérer son abonnement
  stripePortal: () => api.get('/payments/stripe/portal'),

  // Agrégateur LigdiCash (Mobile Money + carte)
  ligdicashConfig:   ()          => api.get('/payments/ligdicash/config'),
  ligdicashInit:     (paymentId) => api.post('/payments/ligdicash/init', { paymentId }),
  ligdicashStatus:   (reference) => api.get(`/payments/ligdicash/status/${encodeURIComponent(reference)}`),
  ligdicashSimulate: (reference, fail = false) => api.post(`/payments/ligdicash/simulate/${encodeURIComponent(reference)}`, { fail }),

  // Mobile Money via CinetPay
  mobileMoneyInitiate: (paymentId, phoneNumber, operateur) =>
    api.post('/payments/cinetpay/initiate', { paymentId, phoneNumber, operateur }),
}
