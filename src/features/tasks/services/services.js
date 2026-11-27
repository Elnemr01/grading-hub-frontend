import client from '@/axios/axiosGlobals'

export const getAllTasks = ({ page = 1, limit = 10 } = {}) =>
    client.get('/api/tasks/all', { params: { page, limit } })

export const getTaskById = (id) => client.get(`/api/tasks/${id}`)

export const createTask = (taskData) => client.post('/api/tasks/add', taskData)

export const editTask = ({ id, ...taskData }) => client.post(`/api/tasks/edit/${id}`, taskData)

export const deleteTask = (id) => client.delete(`/api/tasks/${id}`)
