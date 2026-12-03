import { useMutation, useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import { resubmitTask } from '../services/services'

const useResubmitTask = () => {
    const queryClient = useQueryClient()

    const { mutate: resubmit, isPending, isError, error } = useMutation({
        mutationKey: ['resubmitTask'],
        mutationFn: resubmitTask,
        onSuccess: (res, variables) => {
            queryClient.invalidateQueries({ queryKey: ['mySubmission', variables.taskId] })
            queryClient.invalidateQueries({ queryKey: ['taskSubmissions', variables.taskId] })
            toast.success(res?.data?.message || 'Task resubmitted successfully')
        },
        onError: (err) => {
            toast.error(
                err?.response?.data?.message ||
                    'Something went wrong, please try again.'
            )
        },
    })

    return { resubmit, isPending, isError, error }
}

export default useResubmitTask
