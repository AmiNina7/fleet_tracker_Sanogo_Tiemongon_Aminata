import axios from 'axios'

const API = axios.create({
  baseURL: 'http://localhost:3000/api'
})

export const getVehicles = () => API.get('/vehicles')
export const createVehicle = (data) => API.post('/vehicles', data)
export const updateVehicle = (id, data) => API.put(`/vehicles/${id}`, data)
export const deleteVehicle = (id) => API.delete(`/vehicles/${id}`)

export const addPosition = (data) => API.post('/positions', data)
export const getHistory = (vehicleId) => API.get(`/positions/${vehicleId}/history`)
export const getNearby = (lat, lng, radius) => 
  API.get(`/positions/nearby?latitude=${lat}&longitude=${lng}&radius=${radius}`)
export const getClosest = (lat, lng) => 
  API.get(`/positions/closest?latitude=${lat}&longitude=${lng}`)