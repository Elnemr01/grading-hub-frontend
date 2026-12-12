import { useMutation } from '@tanstack/react-query'
import { useNavigate } from 'react-router'
import { useAuth } from '@/contextAPI/UserProvider'
import { loginUser } from '../services/services'
import toast from 'react-hot-toast'
import i18n from '@/i18n'

const useLogin = () => {
    const { setGradingUser } = useAuth()
    const navigate = useNavigate()

    const { mutate: login, isPending, isError, error } = useMutation({
        mutationKey: ['login'],
        mutationFn: (data)=> loginUser(data),
        onSuccess: (res) => {
            const user = res.data.data
            localStorage.setItem('gradingUser', JSON.stringify(user))
            setGradingUser(user)
            navigate(user.role === 'admin' ? '/admin' : '/student', { replace: true })
        },
        onError: (err) => {
            // console.log(err.response)
            toast.error(
                err?.response?.data?.message ||
                    i18n.t('common.somethingWentWrong')
            )
        }
    })


    return {
        login,
        isPending,
        isError,
        error,
    }
}

export default useLogin
