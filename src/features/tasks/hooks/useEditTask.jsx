import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router'
import toast from 'react-hot-toast'
import { editTask } from '../services/services'
import i18n from '@/i18n'

const useEditTask = () => {
    const navigate = useNavigate()
    const queryClient = useQueryClient()

    const { mutate: updateTask, isPending, isError, error } = useMutation({
        mutationKey: ['editTask'],
        mutationFn: editTask,
        onSuccess: (res, variables) => {
            queryClient.invalidateQueries({ queryKey: ['tasks'] })
            queryClient.invalidateQueries({ queryKey: ['task', variables.id] })
            toast.success(res?.data?.message || i18n.t('toasts.taskUpdated'))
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
        editTask: updateTask,
        isPending,
        isError,
        error,
    }
}

export default useEditTask
