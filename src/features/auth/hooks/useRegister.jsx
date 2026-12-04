import { useMutation } from '@tanstack/react-query'
import { useNavigate } from 'react-router'
import { useAuth } from '@/contextAPI/UserProvider'
import { registerUser } from '../services/services'
import toast from 'react-hot-toast'
import i18n from '@/i18n'

const useRegister = () => {
    const { setGradingUser } = useAuth()
    const navigate = useNavigate()

    const {mutate: register,isPending,isError,error}= useMutation({
        mutationKey: ['register'],
        mutationFn: registerUser,
        onSuccess: (res) => {
            const user = res.data.data
            localStorage.setItem('gradingUser', JSON.stringify(user))
            setGradingUser(user)
            navigate('/student', { replace: true })
        },
        onError: (err) => {
            toast.error(
                err?.response?.data?.message ||
                    i18n.t('common.somethingWentWrong')
            )
        }
    })


    return {
        register,
        isPending,
        isError,
        error,
    }
}

export default useRegister
