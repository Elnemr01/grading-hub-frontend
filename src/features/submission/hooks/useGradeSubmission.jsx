import { useMutation, useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import { gradeSubmission } from '../services/services'

const useGradeSubmission = () => {
    const queryClient = useQueryClient()

    const { mutate: grade, isPending, isError, error } = useMutation({
        mutationKey: ['gradeSubmission'],
        mutationFn: gradeSubmission,
        onSuccess: (res, variables) => {
            queryClient.invalidateQueries({ queryKey: ['taskSubmissions', variables.taskId] })
            queryClient.invalidateQueries({ queryKey: ['mySubmission', variables.taskId] })
            toast.success(res?.data?.message || 'Submission graded successfully')
        },
        onError: (err) => {
            toast.error(
                err?.response?.data?.message ||
                    'Something went wrong, please try again.'
            )
        },
    })

    return { grade, isPending, isError, error }
}

export default useGradeSubmission
