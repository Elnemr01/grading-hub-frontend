import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { getSubmissions } from '../services/services'

const matchesTask = (submission, taskId) => {
    const submissionTaskId =
        typeof submission?.task === 'object' ? submission?.task?._id : submission?.task
    return String(submissionTaskId) === String(taskId)
}

const useTaskSubmissions = (taskId, page = 1, limit = 10) => {
    const { data, isPending, isError, error, refetch, isPlaceholderData } = useQuery({
        queryKey: ['taskSubmissions', taskId, { page, limit }],
        queryFn: async () => {
            const res = await getSubmissions({ taskId, page, limit })
            return res?.data?.data ?? []
        },
        placeholderData: keepPreviousData,
        enabled: Boolean(taskId),
    })

    const all = data ?? []
    const submissions = all.filter((submission) => matchesTask(submission, taskId))

    return {
        submissions,
        hasNext: all.length === limit,
        isPending,
        isError,
        error,
        refetch,
        isPlaceholderData,
    }
}

export default useTaskSubmissions
