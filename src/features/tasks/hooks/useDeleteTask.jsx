import { useMutation, useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import { deleteTask } from '../services/services'
import i18n from '@/i18n'

const useDeleteTask = () => {
    const queryClient = useQueryClient()

    const { mutate: removeTask, isPending, isError, error } = useMutation({
        mutationKey: ['deleteTask'],
        mutationFn: deleteTask,
        onSuccess: (res) => {
            queryClient.invalidateQueries({ queryKey: ['tasks'] })
            toast.success(res?.data?.message || i18n.t('toasts.taskDeleted'))
        },
        onError: (err) => {
            toast.error(
                err?.response?.data?.message ||
                    i18n.t('common.somethingWentWrong')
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
