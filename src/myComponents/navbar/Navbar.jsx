import { Link, useNavigate } from 'react-router'
import { Languages, LogOut, Menu } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useAuth } from '@/contextAPI/UserProvider'
import useLogout from '@/features/auth/hooks/useLogout'
import LanguageSwitcher from '@/myComponents/navbar/LanguageSwitcher'
import { getLanguageTargetLabel } from '@/myComponents/navbar/languageTarget'
import { useState } from 'react'
import { toggleLanguage } from '@/i18n'
import { Button } from '@/components/ui/button'
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuShortcut,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'

const Navbar = () => {
    const { t, i18n } = useTranslation()
    const { gradingUser } = useAuth()
    const { logout, isPending } = useLogout();
    const [isLogin,setIsLogin] = useState(true)
    const navigate = useNavigate()

    const initial = gradingUser?.name?.trim()?.charAt(0)?.toUpperCase() || 'S'
    const target = getLanguageTargetLabel(i18n.language)

    return (
        <nav className="navbar">
            <div className="navbar-inner container">
                <div to="/" className="navbar-brand">
                    <span className="navbar-mark">G</span>
                    <span className="navbar-brand-text">{t('nav.brand')}</span>
                </div>

                <div className="navbar-end hidden md:flex">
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

                <div className="md:hidden">
                    <DropdownMenu>
                        <DropdownMenuTrigger
                            render={
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    aria-label={t('nav.openMenu')}
                                    title={t('nav.openMenu')}
                                />
                            }
                        >
                            <Menu aria-hidden="true" />
                        </DropdownMenuTrigger>

                        <DropdownMenuContent align="end" className="min-w-60">

                            {
                                gradingUser && <>
                                    <DropdownMenuItem className="flex items-center gap-2.5">
                                        <span className="navbar-user-avatar" aria-hidden="true">
                                            {initial}
                                        </span>
                                        <span className="truncate text-sm font-semibold text-foreground">
                                            {gradingUser.name}
                                        </span>
                                    </DropdownMenuItem>
        
                                    <DropdownMenuSeparator />
                                </>
                            }

                            {gradingUser ? (
                                <div className="flex flex-col gap-2 px-2 py-1">


                                    <DropdownMenuItem onClick={toggleLanguage}>
                                        <Languages aria-hidden="true" />
                                        {t('nav.switchLanguage')}
                                        <DropdownMenuShortcut>{target}</DropdownMenuShortcut>
                                    </DropdownMenuItem>

                                    <DropdownMenuItem
                                        variant="destructive"
                                        onClick={logout}
                                        disabled={isPending}
                                    >
                                        <LogOut aria-hidden="true" />
                                        {isPending ? t('nav.loggingOut') : t('nav.logout')}
                                    </DropdownMenuItem>
                                </div>
                            ) : (
                                <div className="flex flex-col gap-2 px-2 py-1">
                                    <DropdownMenuItem onClick={toggleLanguage}>
                                        <Languages aria-hidden="true" />
                                        {t('nav.switchLanguage')}
                                        <DropdownMenuShortcut>{target}</DropdownMenuShortcut>
                                    </DropdownMenuItem>
                                    
                                    <DropdownMenuSeparator />

                                    <DropdownMenuItem onClick={() => navigate('/login')}>
                                        {t('nav.login')}
                                    </DropdownMenuItem>
                                    <DropdownMenuItem onClick={() => navigate('/register')}>
                                        {t('nav.createAccount')}
                                    </DropdownMenuItem>
                                </div>
                            )}
                        </DropdownMenuContent>
                    </DropdownMenu>
                </div>
            </div>
        </nav>
    )
}

export default Navbar
