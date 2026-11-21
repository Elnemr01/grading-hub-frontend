import { useNavigate } from 'react-router'
import { useAuth } from '@/contextAPI/UserProvider'

const NotFound = () => {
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
                <h1 id="error-title" className="error-title">Page not found</h1>
                <p className="error-message">
                    Sorry, the page you are looking for doesn&apos;t exist or has been moved.
                    Head back to your home page to keep going.
                </p>
                <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => navigate(homePath)}
                >
                    Back to Home
                </button>
            </section>
        </main>
    )
}

export default NotFound
