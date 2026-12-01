import { BootSequence } from '@/components/soc/BootSequence'
import { Cases } from '@/components/soc/Cases'
import { Contact } from '@/components/soc/Contact'
import { CommandPalette } from '@/components/soc/CommandPalette'
import { Cursor } from '@/components/soc/Cursor'
import { SectionRail } from '@/components/soc/SectionRail'
import { BackToTop, SocFooter } from '@/components/soc/Finish'
import { SpaceBackground } from '@/components/soc/SpaceBackground'
import { About } from '@/components/soc/About'
import { EventLog } from '@/components/soc/EventLog'
import { Interlude } from '@/components/soc/Interlude'
import { Hero } from '@/components/soc/Sections'
import { Toolkit } from '@/components/soc/Toolkit'
import { SocHeader } from '@/components/soc/SocHeader'
import { Ticker } from '@/components/soc/Ticker'
import { Terminal } from '@/components/terminal/Terminal'
import { usePrefersReducedMotion } from '@/hooks/useMotion'
import { useAwayTitle } from '@/hooks/useAwayTitle'
import { useFlyThrough } from '@/hooks/useFlyThrough'
import { useInteractionFx } from '@/hooks/useInteractionFx'
import { useScrollFx } from '@/hooks/useScrollFx'
import { useSpotlight } from '@/hooks/useSpotlight'

/*
 * The SOC console portfolio: an analyst's screen. Hero with an alert queue,
 * whoami, case files, toolkit, event log and the escalation path (contact).
 */

export function SocPage() {
    // Title, description and <html lang> follow the language (useLanguageSync).
    useSpotlight()
    useAwayTitle()
    const reduced = usePrefersReducedMotion()
    useScrollFx(!reduced)
    useFlyThrough(!reduced)
    useInteractionFx(!reduced)
    return (
        <>
            <BootSequence />
            <SpaceBackground />
            <SocHeader />
            <main id="main-content" className="wrap">
                <Hero />
                <Ticker />
                <Interlude to="about" />
                <About />
                <Interlude to="projects" />
                <Cases />
                <Interlude to="arsenal" />
                <Toolkit />
                <Interlude to="experience" />
                <EventLog />
                <Interlude to="contact" />
                <Contact />
            </main>
            <SocFooter />
            <BackToTop />
            <SectionRail />
            <CommandPalette />
            <Terminal />
            <Cursor />
        </>
    )
}
