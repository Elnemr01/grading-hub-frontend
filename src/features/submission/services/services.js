import client from '@/axios/axiosGlobals'

export const getSubmissions = ({ page = 1, limit = 10, taskId, studentId } = {}) =>
    client.get('/api/submissions', { params: { page, limit, taskId, studentId } })

export const submitTask = ({ taskId, file }) => {
    const formData = new FormData()
    formData.append('file', file)

    return client.post(`/api/submissions/new-task/${taskId}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
    })
}

export const resubmitTask = ({ taskId, file }) => {
    const formData = new FormData()
    formData.append('file', file)

    return client.patch(`/api/submissions/resubmit-task/${taskId}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
    })
}

export const deleteSubmission = (id) => client.delete(`/api/submissions/${id}`)

export const gradeSubmission = ({ id, grade, feedback }) =>
    client.patch(`/api/submissions/grade/${id}`, { grade, feedback })
