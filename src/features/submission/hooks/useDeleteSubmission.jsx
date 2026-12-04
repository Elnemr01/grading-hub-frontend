import { useMutation, useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import { deleteSubmission } from '../services/services'
import i18n from '@/i18n'

const useDeleteSubmission = () => {
    const queryClient = useQueryClient()

    const { mutate: remove, isPending, isError, error } = useMutation({
        mutationKey: ['deleteSubmission'],
        mutationFn: ({ id }) => deleteSubmission(id),
        onSuccess: (res, variables) => {
            queryClient.invalidateQueries({ queryKey: ['mySubmission', variables.taskId] })
            queryClient.invalidateQueries({ queryKey: ['taskSubmissions', variables.taskId] })
            toast.success(res?.data?.message || i18n.t('toasts.submissionDeleted'))
        },
        onError: (err) => {
            toast.error(
                err?.response?.data?.message ||
                    i18n.t('common.somethingWentWrong')
            )
        },
    })

    return { remove, isPending, isError, error }
}

export default useDeleteSubmission
