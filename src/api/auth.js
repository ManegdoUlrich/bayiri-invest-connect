import { api } from './client'

export const authApi = {
  login:    (email, password)  => api.post('/auth/login',    { email, password }),
  register: (email, password, fullName, role) =>
                                   api.post('/auth/register', { email, password, fullName, role }),
  me:       ()                 => api.get('/auth/me'),
  changePassword: (currentPassword, newPassword) =>
                                   api.post('/auth/change-password', { currentPassword, newPassword }),
  forgotPassword: (email)           => api.post('/auth/forgot-password', { email }),
  resetPassword:  (token, password) => api.post('/auth/reset-password', { token, password }),
}
