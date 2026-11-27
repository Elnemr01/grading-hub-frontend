import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router'
import toast from 'react-hot-toast'
import { createTask } from '../services/services'

const useAddTask = () => {
    const navigate = useNavigate()
    const queryClient = useQueryClient()

    const { mutate: addTask, isPending, isError, error } = useMutation({
        mutationKey: ['addTask'],
        mutationFn: createTask,
        onSuccess: (res) => {
            queryClient.invalidateQueries({ queryKey: ['tasks'] })
            toast.success(res?.data?.message || 'Task created successfully')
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
        addTask,
        isPending,
        isError,
        error,
    }
}

export default useAddTask
