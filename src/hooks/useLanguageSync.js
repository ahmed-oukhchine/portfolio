import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'

export function useLanguageSync() {
  const { i18n } = useTranslation()

  useEffect(() => {
    const applyLanguage = () => {
      const language = i18n.resolvedLanguage || i18n.language || 'en'
      document.documentElement.lang = language.startsWith('fr') ? 'fr' : 'en'
      document.title = i18n.t('soc.meta.title')

      const description = document.querySelector('meta[name="description"]')
      if (description) {
        description.setAttribute('content', i18n.t('soc.meta.description'))
      }
    }

    applyLanguage()
    i18n.on('languageChanged', applyLanguage)

    return () => {
      i18n.off('languageChanged', applyLanguage)
    }
  }, [i18n])
}