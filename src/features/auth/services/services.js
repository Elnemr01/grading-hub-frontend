import client from '@/axios/axiosGlobals'

export const registerUser = async (userData) => await client.post('/api/users/register', userData)

export const loginUser = async (credentials) => await client.post('/api/users/login', credentials)

export const logoutUser = async () => await client.post('/api/users/logout')