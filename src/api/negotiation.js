import { api } from './client'

// Négociation client ↔ partenaire BTP : plans, devis, échéancier (versions successives)
export const negotiationApi = {
  get: (projectId) => api.get(`/negotiation/projects/${projectId}`),

  proposePlan: (projectId, { title, note, file }) => {
    const fd = new FormData()
    fd.append('title', title)
    if (note) fd.append('note', note)
    fd.append('file', file)
    return api.upload(`/negotiation/projects/${projectId}/plans`, fd)
  },
  proposeQuote:    (projectId, data) => api.post(`/negotiation/projects/${projectId}/quotes`, data),
  proposeSchedule: (projectId, data) => api.post(`/negotiation/projects/${projectId}/schedules`, data),

  // target : 'plan' | 'devis' | 'echeancier'
  decide:   (target, id, decision, comment) => api.post(`/negotiation/${target}/${id}/decision`, { decision, comment }),
  validate: (target, id)                    => api.post(`/negotiation/${target}/${id}/validate`),
  comment:  (target, id, content)           => api.post(`/negotiation/${target}/${id}/comments`, { content }),
}
