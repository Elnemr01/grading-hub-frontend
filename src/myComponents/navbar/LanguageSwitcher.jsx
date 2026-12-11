import { useTranslation } from 'react-i18next'
import { Languages } from 'lucide-react'
import { toggleLanguage } from '@/i18n'
import { getLanguageTargetLabel } from '@/myComponents/navbar/languageTarget'

const LanguageSwitcher = () => {
    const { t, i18n } = useTranslation()

    const target = getLanguageTargetLabel(i18n.language)

    return (
        <button
            type="button"
            className="navbar-lang"
            onClick={toggleLanguage}
            aria-label={t('nav.switchLanguage')}
            title={t('nav.switchLanguage')}
        >
            <Languages size={16} aria-hidden="true" strokeWidth={2.2} />
            <span className="navbar-lang-code" aria-hidden="true">{target}</span>
        </button>
    )
}

export default LanguageSwitcher
