import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router'
import toast from 'react-hot-toast'
import { editTask } from '../services/services'

const useEditTask = () => {
    const navigate = useNavigate()
    const queryClient = useQueryClient()

    const { mutate: updateTask, isPending, isError, error } = useMutation({
        mutationKey: ['editTask'],
        mutationFn: editTask,
        onSuccess: (res, variables) => {
            queryClient.invalidateQueries({ queryKey: ['tasks'] })
            queryClient.invalidateQueries({ queryKey: ['task', variables.id] })
            toast.success(res?.data?.message || 'Task updated successfully')
            navigate('/admin', { replace: true })
        },
        onError: (err) => {
            toast.error(
                err?.response?.data?.message ||
                    'Something went wrong, please try again.'
            )
        },
    })

    return {
        editTask: updateTask,
        isPending,
        isError,
        error,
    }
}

export default useEditTask
