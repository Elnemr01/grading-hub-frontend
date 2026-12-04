import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import en from '@/locales/en.json'
import ar from '@/locales/ar.json'

export const LANGUAGES = ['en', 'ar']
export const LANGUAGE_STORAGE_KEY = 'gradehub_language'

const getInitialLanguage = () => {
  const saved = localStorage.getItem(LANGUAGE_STORAGE_KEY)
  if (LANGUAGES.includes(saved)) return saved

  return navigator.language?.toLowerCase().startsWith('ar') ? 'ar' : 'en'
}

const applyDocumentLanguage = (lng) => {
  document.documentElement.lang = lng
  document.documentElement.dir = lng === 'ar' ? 'rtl' : 'ltr'
}

i18n.use(initReactI18next).init({
  resources: {
    en: { translation: en },
    ar: { translation: ar },
  },
  lng: getInitialLanguage(),
  fallbackLng: 'en',
  supportedLngs: LANGUAGES,
  interpolation: {
    escapeValue: false,
  },
  returnNull: false,
})

applyDocumentLanguage(i18n.language)

i18n.on('languageChanged', (lng) => {
  localStorage.setItem(LANGUAGE_STORAGE_KEY, lng)
  applyDocumentLanguage(lng)
})

export const toggleLanguage = () => {
  const next = i18n.language === 'ar' ? 'en' : 'ar'
  return i18n.changeLanguage(next)
}

export default i18n
