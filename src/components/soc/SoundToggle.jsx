import { useSyncExternalStore } from 'react'
import { FiVolume2, FiVolumeX } from 'react-icons/fi'
import { useTranslation } from 'react-i18next'

import { isSoundOn, setSound, subscribeSound } from '@/utils/sound'

export function SoundToggle() {
    const { t } = useTranslation()
    const on = useSyncExternalStore(subscribeSound, isSoundOn, () => false)
    const label = t(on ? 'ux.sound.off' : 'ux.sound.on')
    return (
        <button
            type="button"
            className="theme-toggle sound-toggle"
            data-on={on}
            aria-pressed={on}
            onClick={() => setSound(!on)}
            aria-label={label}
            title={label}
        >
            {on ? <FiVolume2 aria-hidden="true" size={15} /> : <FiVolumeX aria-hidden="true" size={15} />}
        </button>
    )
}
