import { useCallback, useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'

import { contactDetails } from '@/data/contact'
import { navigationLinks } from '@/data/navigation'
import { cases } from '@/data/cases'
import { skillCategories } from '@/data/skills'

/*
 * A small terminal for curious visitors. Open it with the ` key, by typing
 * "sudo" anywhere on the page, or from the footer. It is a native <dialog>,
 * so focus is trapped, Escape closes it and the page behind is inert.
 *
 * Every answer comes from the site's own data and translations, so the
 * terminal can never say something the page does not.
 */

const SECTION_IDS = navigationLinks.map(({ href }) => href.slice(1))
const HISTORY_LIMIT = 30
// The console's own names for sections, plus a few habits (cd ~).
const ALIASES = {
    '~': 'home', hero: 'home', whoami: 'about', cases: 'projects', toolkit: 'arsenal',
    skills: 'arsenal', log: 'experience', escalate: 'contact',
}

function isTyping(target) {
    return (
        target instanceof HTMLElement &&
        (target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName))
    )
}

function goToSection(id) {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    history.replaceState(null, '', `#${id}`)
}

export function Terminal() {
    const { t, i18n } = useTranslation()
    const dialogRef = useRef(null)
    const inputRef = useRef(null)
    const outputRef = useRef(null)
    const execRef = useRef(null)
    const [lines, setLines] = useState([])
    const [value, setValue] = useState('')
    const [history, setHistory] = useState([])
    const [cursor, setCursor] = useState(-1)

    const welcome = useCallback(() => [{ kind: 'system', text: t('ux.terminal.welcome') }], [t])

    const open = useCallback(() => {
        const dialog = dialogRef.current
        if (!dialog || dialog.open) return
        setLines((current) => (current.length ? current : welcome()))
        dialog.showModal()
        requestAnimationFrame(() => inputRef.current?.focus())
    }, [welcome])

    const close = useCallback(() => dialogRef.current?.close(), [])

    /* ` toggles it; "sudo" typed anywhere opens it; the footer asks for it. */
    useEffect(() => {
        let typed = ''
        const onKey = (event) => {
            if (event.ctrlKey || event.metaKey || event.altKey) return
            if (dialogRef.current?.open) return
            if (isTyping(event.target)) return
            if (event.key === '`') {
                event.preventDefault()
                open()
                return
            }
            if (event.key.length === 1) {
                typed = (typed + event.key.toLowerCase()).slice(-4)
                if (typed === 'sudo') {
                    typed = ''
                    open()
                }
            }
        }
        const onRequest = (event) => {
            open()
            const command = event.detail?.command
            if (command) requestAnimationFrame(() => execRef.current?.(command))
        }
        window.addEventListener('keydown', onKey)
        window.addEventListener('terminal:open', onRequest)
        return () => {
            window.removeEventListener('keydown', onKey)
            window.removeEventListener('terminal:open', onRequest)
        }
    }, [open])

    /* Keep the newest output in view. */
    useEffect(() => {
        const output = outputRef.current
        if (output) output.scrollTop = output.scrollHeight
    }, [lines])

    const sectionName = (id) => {
        const link = navigationLinks.find(({ href }) => href === `#${id}`)
        return link ? t(link.labelKey) : id
    }

    const run = (raw) => {
        const [command = '', ...args] = raw.trim().split(/\s+/)
        const name = command.toLowerCase()
        const arg = (args[0] ?? '').toLowerCase().replace(/^#/, '')

        switch (name) {
            case '':
                return []
            case 'help':
                return [
                    { kind: 'heading', text: t('ux.terminal.help') },
                    ...Object.entries(
                        t('ux.terminal.helpItems', { returnObjects: true }),
                    ).map(([key, text]) => ({ kind: 'pair', key, text })),
                ]
            case 'whoami':
                return [
                    { kind: 'accent', text: `${t('common.brandName')} · ${t('common.brandRole')}` },
                    { kind: 'text', text: t('about.intro') },
                ]
            case 'skills':
            case 'arsenal':
                return skillCategories.flatMap((category) => [
                    { kind: 'heading', text: t(`arsenal.categories.${category.id}.title`) },
                    {
                        kind: 'text',
                        text: category.items
                            .map((item) => item.name ?? t(item.nameKey))
                            .join(' · '),
                    },
                ])
            case 'projects':
            case 'ls':
                if (name === 'ls' && arg !== 'projects') {
                    return [
                        { kind: 'heading', text: t('ux.terminal.sections') },
                        { kind: 'text', text: SECTION_IDS.join('  ') },
                    ]
                }
                return cases.map(({ id, type, featured }) => ({
                    kind: featured ? 'accent' : 'text',
                    text: `${t(`soc.cases.types.${type}`).padEnd(12)} ${t(`soc.cases.items.${id}.title`)}`,
                }))
            case 'siren':
                return [
                    {
                        kind: 'accent',
                        text: `${t('projects.siren.name')} · ${t('projects.siren.subtitle')}`,
                    },
                    { kind: 'text', text: t('soc.cases.items.siren.summary') },
                    { kind: 'muted', text: 'goto projects' },
                ]
            case 'contact':
                return [
                    {
                        kind: 'text',
                        text: t('ux.terminal.contactLines', {
                            email: contactDetails.email,
                            github: contactDetails.githubLabel,
                        }),
                    },
                    { kind: 'muted', text: 'goto contact' },
                ]
            case 'goto':
            case 'cd': {
                const id = ALIASES[arg] ?? arg
                if (!SECTION_IDS.includes(id)) {
                    return [
                        { kind: 'error', text: t('ux.terminal.noSection', { section: arg || '?' }) },
                        { kind: 'muted', text: SECTION_IDS.join('  ') },
                    ]
                }
                close()
                goToSection(id)
                return [{ kind: 'muted', text: t('ux.terminal.going', { section: sectionName(id) }) }]
            }
            case 'lang':
                if (arg === 'en' || arg === 'fr') {
                    i18n.changeLanguage(arg)
                    return [
                        {
                            kind: 'muted',
                            text: t('ux.terminal.language', { language: arg.toUpperCase() }),
                        },
                    ]
                }
                return [{ kind: 'error', text: 'lang en | lang fr' }]
            case 'sudo':
            case 'su':
                return [{ kind: 'error', text: t('ux.terminal.sudo') }]
            case 'clear':
                return null
            case 'exit':
            case 'quit':
                close()
                return []
            default:
                return [{ kind: 'error', text: t('ux.terminal.unknown', { command }) }]
        }
    }

    const execute = (entry) => {
        const output = run(entry)
        setValue('')
        setCursor(-1)
        if (entry.trim()) setHistory((current) => [entry, ...current].slice(0, HISTORY_LIMIT))
        if (output === null) {
            setLines([])
            return
        }
        setLines((current) => [...current, { kind: 'command', text: entry }, ...output])
    }
    // For commands sent from outside (the command palette).
    useEffect(() => {
        execRef.current = execute
    })

    const submit = (event) => {
        event.preventDefault()
        execute(value)
    }

    /* ↑ / ↓ walk the history. */
    const onInputKey = (event) => {
        if (event.key !== 'ArrowUp' && event.key !== 'ArrowDown') return
        event.preventDefault()
        const next =
            event.key === 'ArrowUp'
                ? Math.min(history.length - 1, cursor + 1)
                : Math.max(-1, cursor - 1)
        setCursor(next)
        setValue(next === -1 ? '' : history[next])
    }

    return (
        <dialog
            ref={dialogRef}
            className="terminal"
            aria-labelledby="terminal-title"
            onClick={(event) => {
                // A click on the backdrop (the dialog itself) closes it.
                if (event.target === dialogRef.current) close()
            }}
        >
            <div className="terminal-window">
                <div className="terminal-bar">
                    <span className="terminal-dots" aria-hidden="true">
                        <span />
                        <span />
                        <span />
                    </span>
                    <h2 id="terminal-title" className="terminal-title">
                        {t('ux.terminal.title')} · ahmed@soc:~
                    </h2>
                    <button
                        type="button"
                        className="terminal-close"
                        onClick={close}
                        aria-label={t('ux.terminal.close')}
                    >
                        ×
                    </button>
                </div>

                <div ref={outputRef} className="terminal-output" role="log" aria-live="polite">
                    {lines.map((line, index) => (
                        <p key={index} className={`terminal-line is-${line.kind}`}>
                            {line.kind === 'command' ? (
                                <>
                                    <span className="terminal-prompt" aria-hidden="true">
                                        ❯{' '}
                                    </span>
                                    {line.text}
                                </>
                            ) : line.kind === 'pair' ? (
                                <>
                                    <span className="terminal-key">{line.key}</span>
                                    {line.text}
                                </>
                            ) : (
                                line.text
                            )}
                        </p>
                    ))}
                </div>

                <form className="terminal-form" onSubmit={submit}>
                    <span className="terminal-prompt" aria-hidden="true">
                        ❯
                    </span>
                    <input
                        ref={inputRef}
                        value={value}
                        onChange={(event) => setValue(event.target.value)}
                        onKeyDown={onInputKey}
                        aria-label={t('ux.terminal.input')}
                        className="terminal-input"
                        autoComplete="off"
                        autoCapitalize="off"
                        spellCheck="false"
                    />
                </form>
            </div>
        </dialog>
    )
}

export default Terminal
