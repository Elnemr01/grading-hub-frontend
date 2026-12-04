import { useMutation, useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import { gradeSubmission } from '../services/services'
import i18n from '@/i18n'

const useGradeSubmission = () => {
    const queryClient = useQueryClient()

    const { mutate: grade, isPending, isError, error } = useMutation({
        mutationKey: ['gradeSubmission'],
        mutationFn: gradeSubmission,
        onSuccess: (res, variables) => {
            queryClient.invalidateQueries({ queryKey: ['taskSubmissions', variables.taskId] })
            queryClient.invalidateQueries({ queryKey: ['mySubmission', variables.taskId] })
            toast.success(res?.data?.message || i18n.t('toasts.submissionGraded'))
        },
        onError: (err) => {
            toast.error(
                err?.response?.data?.message ||
                    i18n.t('common.somethingWentWrong')
            )
        },
    })

    return { grade, isPending, isError, error }
}

export default useGradeSubmission
