import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react'
import {
    FiArrowRight,
    FiBriefcase,
    FiCopy,
    FiFolder,
    FiGithub,
    FiGlobe,
    FiHelpCircle,
    FiLink,
    FiMail,
    FiMoon,
    FiSearch,
    FiShare2,
    FiSun,
    FiTerminal,
    FiTool,
    FiUserPlus,
    FiVolume2,
    FiVolumeX,
} from 'react-icons/fi'
import { useTranslation } from 'react-i18next'

import { cases } from '@/data/cases'
import { contactDetails } from '@/data/contact'
import { navigationLinks } from '@/data/navigation'
import { skillCategories } from '@/data/skills'
import { useColorTheme } from '@/hooks/useColorTheme'
import { isSoundOn, setSound, subscribeSound } from '@/utils/sound'

/*
 * Command palette: Ctrl/⌘ + K (or the button in the header) opens a search
 * over the whole site: jump to a section, open any case file, or run an
 * action (copy the email, switch theme or language, open the terminal).
 *
 * A native <dialog>: focus is trapped, Escape closes it, the page is inert.
 * Arrow keys move, Enter runs, typing filters.
 */

function goTo(id) {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    history.replaceState(null, '', `#${id}`)
}

/** Scroll to a section, then tell it what to show once it is there. */
function goAndAsk(id, event, detail) {
    goTo(id)
    window.dispatchEvent(new CustomEvent(event, { detail }))
}

const TICKETS = [
    ['job', FiBriefcase],
    ['internship', FiUserPlus],
    ['question', FiHelpCircle],
]
const COMMANDS = ['whoami', 'skills', 'projects', 'help']
const canShare = typeof navigator !== 'undefined' && typeof navigator.share === 'function'

const SHORTCUT = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform) ? '⌘ K' : 'Ctrl K'

const fold = (text) => text.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()

export function CommandPalette() {
    const { t, i18n } = useTranslation()
    const [theme, toggleTheme] = useColorTheme()
    const sound = useSyncExternalStore(subscribeSound, isSoundOn, () => false)
    const dialogRef = useRef(null)
    const inputRef = useRef(null)
    const listRef = useRef(null)
    const [query, setQuery] = useState('')
    const [index, setIndex] = useState(0)
    const [note, setNote] = useState('')

    const open = useCallback(() => {
        const dialog = dialogRef.current
        if (!dialog || dialog.open) return
        setQuery('')
        setIndex(0)
        setNote('')
        dialog.showModal()
        requestAnimationFrame(() => inputRef.current?.focus())
    }, [])
    const close = useCallback(() => dialogRef.current?.close(), [])

    useEffect(() => {
        const onKey = (event) => {
            if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
                event.preventDefault()
                if (dialogRef.current?.open) close()
                else if (!document.querySelector('dialog[open]')) open()
            }
        }
        const onRequest = () => open()
        window.addEventListener('keydown', onKey)
        window.addEventListener('palette:open', onRequest)
        return () => {
            window.removeEventListener('keydown', onKey)
            window.removeEventListener('palette:open', onRequest)
        }
    }, [open, close])

    const language = (i18n.resolvedLanguage || 'en').slice(0, 2)
    const items = useMemo(() => {
        const sections = navigationLinks.map(({ href, labelKey }) => ({
            id: `go-${href}`,
            group: 'sections',
            icon: FiArrowRight,
            label: t(labelKey),
            hint: href,
            run: () => goTo(href.slice(1)),
        }))
        const files = cases.map((item) => ({
            id: `case-${item.id}`,
            group: 'cases',
            icon: FiFolder,
            label: t(`soc.cases.items.${item.id}.title`),
            hint: item.stack.slice(0, 3).join(' · '),
            keywords: item.stack.join(' '),
            run: () => {
                window.location.hash = `#projects/${item.id}`
            },
        }))
        const toolkit = skillCategories.map((category, index) => {
            const names = category.items.map((item) => (item.nameKey ? t(item.nameKey) : item.name))
            return {
                id: `toolkit-${category.id}`,
                group: 'toolkit',
                icon: FiTool,
                label: t(`arsenal.categories.${category.id}.title`),
                hint: names.slice(0, 3).join(' · '),
                keywords: names.join(' '),
                run: () => goAndAsk('arsenal', 'toolkit:show', { index }),
            }
        })
        const reach = [
            ...TICKETS.map(([topic, icon]) => ({
                id: `ticket-${topic}`,
                icon,
                label: t('ux.palette.ticket', { topic: t(`soc.contact.topics.${topic}`) }),
                hint: '#contact',
                run: () => goAndAsk('contact', 'contact:prefill', { topic }),
            })),
            {
                id: 'email',
                icon: FiMail,
                label: t('ux.palette.email'),
                hint: contactDetails.email,
                run: () => {
                    window.location.href = `mailto:${contactDetails.email}`
                },
            },
        ].map((item) => ({ ...item, group: 'reach' }))
        const terminal = COMMANDS.map((command) => ({
            id: `cmd-${command}`,
            group: 'terminal',
            icon: FiTerminal,
            label: t('ux.palette.runCommand', { command }),
            hint: `$ ${command}`,
            run: () => window.dispatchEvent(new CustomEvent('terminal:open', { detail: { command } })),
        }))
        const pageUrl = `${window.location.origin}${window.location.pathname}`
        const actions = [
            {
                id: 'copy-email',
                icon: FiCopy,
                label: t('ux.palette.copyEmail'),
                hint: contactDetails.email,
                keep: true,
                run: async () => {
                    try {
                        await navigator.clipboard.writeText(contactDetails.email)
                        setNote(t('ux.palette.copied'))
                    } catch {
                        window.location.href = `mailto:${contactDetails.email}`
                    }
                },
            },
            {
                id: 'copy-link',
                icon: FiLink,
                label: t('ux.palette.copyLink'),
                hint: window.location.host,
                keep: true,
                run: async () => {
                    try {
                        await navigator.clipboard.writeText(pageUrl)
                        setNote(t('ux.palette.linkCopied'))
                    } catch {
                        setNote(pageUrl)
                    }
                },
            },
            ...(canShare
                ? [
                      {
                          id: 'share',
                          icon: FiShare2,
                          label: t('ux.palette.share'),
                          run: () => navigator.share({ title: document.title, url: pageUrl }).catch(() => {}),
                      },
                  ]
                : []),
            {
                id: 'sound',
                icon: sound ? FiVolumeX : FiVolume2,
                label: t(sound ? 'ux.sound.off' : 'ux.sound.on'),
                keep: true,
                run: () => setSound(!sound),
            },
            {
                id: 'theme',
                icon: theme === 'light' ? FiMoon : FiSun,
                label: t(theme === 'light' ? 'soc.theme.toDark' : 'soc.theme.toLight'),
                run: toggleTheme,
            },
            {
                id: 'language',
                icon: FiGlobe,
                label: t('ux.palette.language'),
                hint: language === 'fr' ? 'FR → EN' : 'EN → FR',
                run: () => i18n.changeLanguage(language === 'fr' ? 'en' : 'fr'),
            },
            {
                id: 'terminal',
                icon: FiTerminal,
                label: t('ux.palette.terminal'),
                hint: '`',
                run: () => window.dispatchEvent(new Event('terminal:open')),
            },
            {
                id: 'github',
                icon: FiGithub,
                label: t('ux.palette.github'),
                hint: contactDetails.githubLabel,
                run: () => window.open(contactDetails.github, '_blank', 'noopener,noreferrer'),
            },
        ].map((item) => ({ ...item, group: 'actions' }))
        return [...sections, ...files, ...toolkit, ...reach, ...terminal, ...actions]
    }, [t, i18n, theme, toggleTheme, language, sound])

    const shown = useMemo(() => {
        const words = fold(query).split(/\s+/).filter(Boolean)
        if (!words.length) return items
        return items.filter((item) => {
            const text = fold(`${item.label} ${item.hint ?? ''} ${item.keywords ?? ''} ${t(`ux.palette.groups.${item.group}`)}`)
            return words.every((word) => text.includes(word))
        })
    }, [items, query, t])

    const current = Math.min(index, Math.max(shown.length - 1, 0))

    // Keep the highlighted row in view.
    useEffect(() => {
        listRef.current?.querySelector(`[data-index="${current}"]`)?.scrollIntoView({ block: 'nearest' })
    }, [current])

    const run = useCallback(
        (item) => {
            if (!item) return
            if (item.keep) {
                item.run()
                return
            }
            close()
            // Let the dialog close (and give the page back) before moving.
            requestAnimationFrame(() => item.run())
        },
        [close],
    )

    const onKeyDown = (event) => {
        if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
            event.preventDefault()
            const step = event.key === 'ArrowDown' ? 1 : -1
            setIndex((current + step + shown.length) % Math.max(shown.length, 1))
        } else if (event.key === 'Enter') {
            event.preventDefault()
            run(shown[current])
        }
    }

    let lastGroup = null
    return (
        <dialog
            ref={dialogRef}
            className="palette"
            aria-label={t('ux.palette.title')}
            onClick={(event) => event.target === event.currentTarget && close()}
        >
            <div className="palette-window">
                <label className="palette-search">
                    <FiSearch aria-hidden="true" />
                    <span className="sr-only">{t('ux.palette.title')}</span>
                    <input
                        ref={inputRef}
                        type="text"
                        role="combobox"
                        aria-expanded="true"
                        aria-controls="palette-list"
                        aria-activedescendant={shown[current] ? `palette-${shown[current].id}` : undefined}
                        autoComplete="off"
                        spellCheck="false"
                        placeholder={t('ux.palette.placeholder')}
                        value={query}
                        onChange={(event) => {
                            setQuery(event.target.value)
                            setIndex(0)
                            setNote('')
                        }}
                        onKeyDown={onKeyDown}
                    />
                    <kbd>esc</kbd>
                </label>
                <ul
                    id="palette-list"
                    ref={listRef}
                    className="palette-list"
                    role="listbox"
                    aria-label={t('ux.palette.title')}
                    onClick={(event) => {
                        const row = event.target.closest('[data-index]')
                        if (row) run(shown[Number(row.dataset.index)])
                    }}
                >
                    {shown.length === 0 ? (
                        <li className="palette-empty" role="presentation">
                            {t('ux.palette.empty', { query })}
                        </li>
                    ) : (
                        shown.map((item, i) => {
                            const heading = item.group !== lastGroup ? t(`ux.palette.groups.${item.group}`) : null
                            lastGroup = item.group
                            const Icon = item.icon
                            return (
                                <li key={item.id} role="presentation">
                                    {heading ? (
                                        <p className="palette-group" aria-hidden="true">
                                            {heading}
                                        </p>
                                    ) : null}
                                    <div
                                        id={`palette-${item.id}`}
                                        role="option"
                                        aria-selected={i === current}
                                        data-index={i}
                                        className="palette-item"
                                        onMouseMove={() => i !== current && setIndex(i)}
                                    >
                                        <Icon aria-hidden="true" />
                                        <span className="palette-label">{item.label}</span>
                                        {item.hint ? <span className="palette-hint">{item.hint}</span> : null}
                                        <span className="palette-enter" aria-hidden="true">
                                            ↵
                                        </span>
                                    </div>
                                </li>
                            )
                        })
                    )}
                </ul>
                <div className="palette-foot" aria-live="polite">
                    {note ? (
                        <span className="palette-note">✓ {note}</span>
                    ) : (
                        <span>
                            <kbd>↑</kbd>
                            <kbd>↓</kbd> {t('ux.palette.move')} · <kbd>↵</kbd> {t('ux.palette.run')}
                        </span>
                    )}
                    <span className="palette-brand">{SHORTCUT}</span>
                </div>
            </div>
        </dialog>
    )
}

/** The header's way in, showing the shortcut. */
export function PaletteButton() {
    const { t } = useTranslation()
    return (
        <button
            type="button"
            className="palette-btn"
            onClick={() => window.dispatchEvent(new Event('palette:open'))}
            aria-label={t('ux.palette.open')}
            title={t('ux.palette.open')}
        >
            <FiSearch aria-hidden="true" size={14} />
            <kbd>{SHORTCUT}</kbd>
        </button>
    )
}
