import { Link } from 'react-router'
import { LogOut } from 'lucide-react'
import { useAuth } from '@/contextAPI/UserProvider'
import useLogout from '@/features/auth/hooks/useLogout'
import { useState } from 'react'

const Navbar = () => {
    const { gradingUser } = useAuth()
    const { logout, isPending } = useLogout();
    const [isLogin,setIsLogin] = useState(true)

    const initial = gradingUser?.name?.trim()?.charAt(0)?.toUpperCase() || 'S'

    return (
        <nav className="navbar">
            <div className="navbar-inner container">
                <div to="/" className="navbar-brand">
                    <span className="navbar-mark">G</span>
                    <span className="navbar-brand-text">GradeHub</span>
                </div>

                {gradingUser ? (
                    <div className="navbar-user">
                        <span className="navbar-user-avatar" aria-hidden="true">
                            {initial}
                        </span>
                        <span className="navbar-user-name">{gradingUser.name}</span>

                        <button
                            type="button"
                            className="navbar-logout bg-red-500 text-white hover:border-transparent"
                            onClick={logout}
                            disabled={isPending}
                            aria-label="Log out"
                        >
                            <LogOut size={16} aria-hidden="true" strokeWidth={2.2} />
                            {isPending ? 'Logging out…' : 'Logout'}
                        </button>
                    </div>
                ) : !isLogin ? (
                    <Link className="navbar-login" to="/login" onClick={() => setIsLogin(old => !old)}>
                        Login
                    </Link>
                ) : (
                    <Link className="navbar-login" to="/register" onClick={() => setIsLogin(old => !old)}>
                        create account
                    </Link>
                )}
            </div>
        </nav>
    )
}

export default Navbar
