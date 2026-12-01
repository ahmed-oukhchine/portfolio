import { FiMoon, FiSun } from 'react-icons/fi'
import { useTranslation } from 'react-i18next'

import { useColorTheme } from '@/hooks/useColorTheme'

export function ThemeToggle() {
    const { t } = useTranslation()
    const [theme, toggle] = useColorTheme()
    const light = theme === 'light'
    return (
        <button
            type="button"
            className="theme-toggle"
            onClick={toggle}
            aria-label={t(light ? 'soc.theme.toDark' : 'soc.theme.toLight')}
            title={t(light ? 'soc.theme.toDark' : 'soc.theme.toLight')}
        >
            {light ? <FiMoon aria-hidden="true" size={15} /> : <FiSun aria-hidden="true" size={15} />}
        </button>
    )
}
