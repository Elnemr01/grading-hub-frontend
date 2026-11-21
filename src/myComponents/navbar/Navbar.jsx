import { Link } from 'react-router'
import { useAuth } from '@/contextAPI/UserProvider'

const Navbar = () => {
    const { gradingUser } = useAuth()

    const initial = gradingUser?.name?.trim()?.charAt(0)?.toUpperCase() || 'S'

    return (
        <nav className="navbar">
            <div className="navbar-inner container">
                <div to="/" className="navbar-brand">
                    <span className="navbar-mark">G</span>
                    <span className="navbar-brand-text">GradeHub</span>
                </div>

                {gradingUser && (
                    <div className="navbar-user">
                        <span className="navbar-user-avatar" aria-hidden="true">
                            {initial}
                        </span>
                        <span className="navbar-user-name">{gradingUser.name}</span>
                    </div>
                )}
            </div>
        </nav>
    )
}

export default Navbar
