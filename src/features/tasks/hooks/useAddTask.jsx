import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router'
import toast from 'react-hot-toast'
import { createTask } from '../services/services'
import i18n from '@/i18n'

const useAddTask = () => {
    const navigate = useNavigate()
    const queryClient = useQueryClient()

    const { mutate: addTask, isPending, isError, error } = useMutation({
        mutationKey: ['addTask'],
        mutationFn: createTask,
        onSuccess: (res) => {
            queryClient.invalidateQueries({ queryKey: ['tasks'] })
            toast.success(res?.data?.message || i18n.t('toasts.taskCreated'))
            navigate('/admin', { replace: true })
        },
        onError: (err) => {
            toast.error(
                err?.response?.data?.message ||
                    i18n.t('common.somethingWentWrong')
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
