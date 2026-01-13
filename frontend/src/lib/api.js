import axios from 'axios'

const api = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json',
  },
})

export const businessesApi = {
  list: async (skip = 0, limit = 100) => {
    const response = await api.get(`/businesses/?skip=${skip}&limit=${limit}`)
    return response.data
  },
  
  get: async (id) => {
    const response = await api.get(`/businesses/${id}`)
    return response.data
  },
  
  uploadCSV: async (file) => {
    const formData = new FormData()
    formData.append('file', file)
    const response = await api.post('/businesses/upload-csv', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    })
    return response.data
  },
}

export const emailsApi = {
  getForBusiness: async (businessId) => {
    const response = await api.get(`/emails/business/${businessId}`)
    return response.data
  },
  
  generate: async (businessId) => {
    const response = await api.post(`/emails/generate/${businessId}`)
    return response.data
  },
  
  update: async (emailId, data) => {
    const response = await api.put(`/emails/${emailId}`, data)
    return response.data
  },
  
  delete: async (emailId) => {
    const response = await api.delete(`/emails/${emailId}`)
    return response.data
  },
}

export default api

