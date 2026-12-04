import { useMutation } from '@tanstack/react-query'
import { useNavigate } from 'react-router'
import toast from 'react-hot-toast'
import { useAuth } from '@/contextAPI/UserProvider'
import { logoutUser } from '../services/services'
import i18n from '@/i18n'

const useLogout = () => {
    const { setGradingUser } = useAuth()
    const navigate = useNavigate()

    const { mutate: logout, isPending, isError, error } = useMutation({
        mutationKey: ['logout'],
        mutationFn: logoutUser,
        onSuccess: (res) => {
            localStorage.removeItem('gradingUser')
            setGradingUser(null)
            toast.success(res?.data?.message || i18n.t('toasts.loggedOut'))
            navigate('/login', { replace: true })
        },
        onError: (err) => {
            toast.error(
                err?.response?.data?.message ||
                    i18n.t('common.somethingWentWrong')
            )
        },
    })

    return {
        logout,
        isPending,
        isError,
        error,
    }
}

export default useLogout
