import { useQuery } from '@tanstack/react-query'
import { useAuth } from '@/contextAPI/UserProvider'
import { getSubmissions } from '../services/services'

const matches = (submission, taskId, studentId) => {
    const submissionTaskId =
        typeof submission?.task === 'object' ? submission?.task?._id : submission?.task
    const submissionStudentId =
        typeof submission?.student === 'object' ? submission?.student?._id : submission?.student

    return String(submissionTaskId) === String(taskId) && String(submissionStudentId) === String(studentId)
}

const useMySubmission = (taskId) => {
    const { gradingUser } = useAuth()
    const studentId = gradingUser?._id

    const { data, isPending, isError, error, refetch } = useQuery({
        queryKey: ['mySubmission', taskId],
        queryFn: async () => {
            const res = await getSubmissions({ taskId, studentId, limit: 100 })
            const submissions = res?.data?.data ?? []
            return submissions.find((submission) => matches(submission, taskId, studentId)) ?? null
        },
        enabled: Boolean(taskId && studentId),
    })

    return {
        submission: data ?? null,
        isPending,
        isError,
        error,
        refetch,
    }
}

export default useMySubmission
