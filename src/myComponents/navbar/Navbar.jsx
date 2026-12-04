import { Link } from 'react-router'
import { LogOut } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useAuth } from '@/contextAPI/UserProvider'
import useLogout from '@/features/auth/hooks/useLogout'
import LanguageSwitcher from '@/myComponents/navbar/LanguageSwitcher'
import { useState } from 'react'

const Navbar = () => {
    const { t } = useTranslation()
    const { gradingUser } = useAuth()
    const { logout, isPending } = useLogout();
    const [isLogin,setIsLogin] = useState(true)

    const initial = gradingUser?.name?.trim()?.charAt(0)?.toUpperCase() || 'S'

    return (
        <nav className="navbar">
            <div className="navbar-inner container">
                <div to="/" className="navbar-brand">
                    <span className="navbar-mark">G</span>
                    <span className="navbar-brand-text">{t('nav.brand')}</span>
                </div>

                <div className="navbar-end">
                    <LanguageSwitcher />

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
                                aria-label={t('nav.logoutAria')}
                            >
                                <LogOut size={16} aria-hidden="true" strokeWidth={2.2} />
                                {isPending ? t('nav.loggingOut') : t('nav.logout')}
                            </button>
                        </div>
                    ) : !isLogin ? (
                        <Link className="navbar-login" to="/login" onClick={() => setIsLogin(old => !old)}>
                            {t('nav.login')}
                        </Link>
                    ) : (
                        <Link className="navbar-login" to="/register" onClick={() => setIsLogin(old => !old)}>
                            {t('nav.createAccount')}
                        </Link>
                    )}
                </div>
            </div>
        </nav>
    )
}

export default Navbar
