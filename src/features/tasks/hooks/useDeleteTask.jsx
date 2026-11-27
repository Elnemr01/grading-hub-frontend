import { useMutation, useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import { deleteTask } from '../services/services'

const useDeleteTask = () => {
    const queryClient = useQueryClient()

    const { mutate: removeTask, isPending, isError, error } = useMutation({
        mutationKey: ['deleteTask'],
        mutationFn: deleteTask,
        onSuccess: (res) => {
            queryClient.invalidateQueries({ queryKey: ['tasks'] })
            toast.success(res?.data?.message || 'Task deleted successfully')
        },
        onError: (err) => {
            toast.error(
                err?.response?.data?.message ||
                    'Something went wrong, please try again.'
            )
        },
    })

    return {
        deleteTask: removeTask,
        isPending,
        isError,
        error,
    }
}

export default useDeleteTask
