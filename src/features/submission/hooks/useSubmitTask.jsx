import { useMutation, useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import { submitTask } from '../services/services'

const useSubmitTask = () => {
    const queryClient = useQueryClient()

    const { mutate: submit, isPending, isError, error } = useMutation({
        mutationKey: ['submitTask'],
        mutationFn: submitTask,
        onSuccess: (res, variables) => {
            queryClient.invalidateQueries({ queryKey: ['mySubmission', variables.taskId] })
            queryClient.invalidateQueries({ queryKey: ['taskSubmissions', variables.taskId] })
            toast.success(res?.data?.message || 'Task submitted successfully')
        },
        onError: (err) => {
            toast.error(
                err?.response?.data?.message ||
                    'Something went wrong, please try again.'
            )
        },
    })

    return { submit, isPending, isError, error }
}

export default useSubmitTask
