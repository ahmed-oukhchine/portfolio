import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'

/** Leaving the tab turns its title into a pending alert; coming back restores it. */
export function useAwayTitle() {
    const { t } = useTranslation()
    useEffect(() => {
        let saved = null
        const onVisibility = () => {
            if (document.hidden) {
                saved = document.title
                document.title = t('ux.away')
            } else if (saved !== null) {
                document.title = saved
                saved = null
            }
        }
        document.addEventListener('visibilitychange', onVisibility)
        return () => {
            document.removeEventListener('visibilitychange', onVisibility)
            if (saved !== null) document.title = saved
        }
    }, [t])
}
