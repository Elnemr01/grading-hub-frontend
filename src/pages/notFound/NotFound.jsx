import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router'
import { useAuth } from '@/contextAPI/UserProvider'

const NotFound = () => {
    const { t } = useTranslation()
    const navigate = useNavigate()
    const { gradingUser } = useAuth()

    const homePath =
        gradingUser?.role === 'student'
            ? '/student'
            : gradingUser?.role === 'admin'
                ? '/admin'
                : '/'

    return (
        <main className="error-page">
            <section className="error-card" aria-labelledby="error-title">
                <span className="error-code" aria-hidden="true">404</span>
                <h1 id="error-title" className="error-title">{t('errors.notFoundTitle')}</h1>
                <p className="error-message">
                    {t('errors.notFoundMessage')}
                </p>
                <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => navigate(homePath)}
                >
                    {t('errors.backHome')}
                </button>
            </section>
        </main>
    )
}

export default NotFound
