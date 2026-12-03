import { useMutation, useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import { deleteSubmission } from '../services/services'

const useDeleteSubmission = () => {
    const queryClient = useQueryClient()

    const { mutate: remove, isPending, isError, error } = useMutation({
        mutationKey: ['deleteSubmission'],
        mutationFn: ({ id }) => deleteSubmission(id),
        onSuccess: (res, variables) => {
            queryClient.invalidateQueries({ queryKey: ['mySubmission', variables.taskId] })
            queryClient.invalidateQueries({ queryKey: ['taskSubmissions', variables.taskId] })
            toast.success(res?.data?.message || 'Submission deleted successfully')
        },
        onError: (err) => {
            toast.error(
                err?.response?.data?.message ||
                    'Something went wrong, please try again.'
            )
        },
    })

    return { remove, isPending, isError, error }
}

export default useDeleteSubmission
