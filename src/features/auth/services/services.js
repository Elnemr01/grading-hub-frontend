import client from '@/axios/axiosGlobals'

export const registerUser = (userData) => client.post('/api/users/register', userData)

export const loginUser = (credentials) => client.post('/api/users/login', credentials)

export const logoutUser = () => client.post('/api/users/logout')