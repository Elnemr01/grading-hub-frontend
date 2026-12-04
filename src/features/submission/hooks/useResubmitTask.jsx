import { useMutation, useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import { resubmitTask } from '../services/services'
import i18n from '@/i18n'

const useResubmitTask = () => {
    const queryClient = useQueryClient()

    const { mutate: resubmit, isPending, isError, error } = useMutation({
        mutationKey: ['resubmitTask'],
        mutationFn: resubmitTask,
        onSuccess: (res, variables) => {
            queryClient.invalidateQueries({ queryKey: ['mySubmission', variables.taskId] })
            queryClient.invalidateQueries({ queryKey: ['taskSubmissions', variables.taskId] })
            toast.success(res?.data?.message || i18n.t('toasts.taskResubmitted'))
        },
        onError: (err) => {
            toast.error(
                err?.response?.data?.message ||
                    i18n.t('common.somethingWentWrong')
            )
        },
    })

    return { resubmit, isPending, isError, error }
}

export default useResubmitTask
