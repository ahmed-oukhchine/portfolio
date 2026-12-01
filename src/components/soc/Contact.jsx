import { useEffect, useState } from "react";
import {
  FiCheck,
  FiCopy,
  FiGithub,
  FiLinkedin,
  FiMail,
  FiMapPin,
  FiPhone,
} from "react-icons/fi";
import { useTranslation } from "react-i18next";

import { FadeIn, Ghost, SplitWords } from "@/components/soc/Sections";
import { ThreatGlobe } from "@/components/soc/ThreatGlobe";
import { contactDetails, formEndpoint } from "@/data/contact";

/*
 * The escalation desk. A large heading over the contact globe (signals
 * arcing in to Nador), then two panels rising over the planet: the direct
 * lines (email with a copy button, GitHub, Nador with its local time) and a
 * message written as an escalation ticket.
 *
 * The ticket posts to Formspree when VITE_FORMSPREE_ENDPOINT is set, and
 * otherwise opens the visitor's email app with the message ready. Sending it
 * makes the globe fire signals back out from Nador.
 */

const TOPICS = ["job", "internship", "question", "other"];

/** The time in Nador, refreshed every 30 seconds. */
function useNadorTime(locale) {
    const [now, setNow] = useState(() => new Date())
    useEffect(() => {
        const id = window.setInterval(() => setNow(new Date()), 30000)
        return () => window.clearInterval(id)
    }, [])
    return new Intl.DateTimeFormat(locale, { hour: '2-digit', minute: '2-digit', timeZone: 'Africa/Casablanca' }).format(now)
}

function CopyButton({ value }) {
  const { t } = useTranslation();
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return undefined;
    const id = window.setTimeout(() => setCopied(false), 1800);
    return () => window.clearTimeout(id);
  }, [copied]);
  return (
    <button
      type="button"
      className="line-action"
      data-copied={copied}
      onClick={() =>
        navigator.clipboard?.writeText(value).then(
          () => setCopied(true),
          () => {},
        )
      }
      aria-label={copied ? t("soc.contact.copied") : t("soc.contact.copy")}
    >
      {copied ? <FiCheck aria-hidden="true" /> : <FiCopy aria-hidden="true" />}
      <span aria-hidden="true">
        {copied ? t("soc.contact.copied") : t("soc.contact.copy")}
      </span>
    </button>
  );
}

function DirectLines() {
  const { t, i18n } = useTranslation();
  const time = useNadorTime(i18n.resolvedLanguage);
  const lines = [
    {
      icon: FiMail,
      label: t("contact.channels.email"),
      value: contactDetails.email,
      href: `mailto:${contactDetails.email}`,
      copy: true,
    },
    {
      icon: FiGithub,
      label: t("contact.channels.github"),
      value: contactDetails.githubLabel,
      href: contactDetails.github,
      external: true,
    },
    contactDetails.linkedin && {
      icon: FiLinkedin,
      label: t("contact.channels.linkedin"),
      value: "LinkedIn",
      href: contactDetails.linkedin,
      external: true,
    },
    contactDetails.phone && {
      icon: FiPhone,
      label: t("contact.channels.phone"),
      value: contactDetails.phone,
      href: `tel:${contactDetails.phone.replace(/\s/g, "")}`,
    },
    {
      icon: FiMapPin,
      label: t("contact.channels.location"),
      value: t("contact.locationValue"),
      note: t("soc.contact.localTime", { time }),
    },
  ].filter(Boolean);

  return (
    <FadeIn className="desk-panel desk-lines">
      <p className="desk-panel-head">
        <span>{t("soc.contact.channels")}</span>
        <span className="desk-live">
          <span className="pulse" aria-hidden="true" />
          {t("soc.contact.open")}
        </span>
      </p>
      <ul>
        {lines.map(
          ({ icon: Icon, label, value, href, external, copy, note }) => (
            <li key={label} className="line">
              <span className="line-icon" aria-hidden="true">
                <Icon />
              </span>
              <span className="line-text">
                <small>{label}</small>
                {href ? (
                  <a
                    href={href}
                    {...(external
                      ? { target: "_blank", rel: "noopener noreferrer" }
                      : {})}
                  >
                    {value}
                    {external ? <span aria-hidden="true"> ↗</span> : null}
                  </a>
                ) : (
                  <span>{value}</span>
                )}
              </span>
              {copy ? <CopyButton value={value} /> : null}
              {note ? <span className="line-note">{note}</span> : null}
            </li>
          ),
        )}
      </ul>
      <p className="desk-note">{t("soc.contact.text")}</p>
    </FadeIn>
  );
}

function Ticket() {
  const { t } = useTranslation();
  // idle | sending | success | error | mailto
  const [status, setStatus] = useState("idle");
  const [topic, setTopic] = useState("job");
  const [length, setLength] = useState(0);
  const [ticketId] = useState(
    () => `ESC-${Math.floor(1000 + Math.random() * 9000)}`,
  );

  // The command palette can open a ticket with its topic already chosen.
  useEffect(() => {
    const onPrefill = (event) => {
      const next = event.detail?.topic;
      if (!TOPICS.includes(next)) return;
      setTopic(next);
      setStatus("idle");
      window.setTimeout(() => {
        document.querySelector('#contact input[name="name"]')?.focus({ preventScroll: true });
      }, 750);
    };
    window.addEventListener("contact:prefill", onPrefill);
    return () => window.removeEventListener("contact:prefill", onPrefill);
  }, []);

  async function handleSubmit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    if (data.get("_gotcha")) return; // honeypot
    data.set("topic", t(`soc.contact.topics.${topic}`));
    // The globe answers: signals go out from Nador.
    window.dispatchEvent(new Event("contact:send"));

    if (!formEndpoint) {
      const subject = encodeURIComponent(
        `[${data.get("topic")}] ${t("contact.form.mailSubject", { name: data.get("name") })}`,
      );
      const body = encodeURIComponent(
        `${data.get("message")}\n\n— ${data.get("name")} (${data.get("email")})`,
      );
      window.location.href = `mailto:${contactDetails.email}?subject=${subject}&body=${body}`;
      setStatus("mailto");
      return;
    }

    setStatus("sending");
    try {
      const response = await fetch(formEndpoint, {
        method: "POST",
        headers: { Accept: "application/json" },
        body: data,
      });
      if (!response.ok)
        throw new Error(`Form request failed: ${response.status}`);
      form.reset();
      setLength(0);
      setStatus("success");
    } catch {
      setStatus("error");
    }
  }

  const done = status === "success" || status === "mailto";

  return (
    <FadeIn className="desk-panel ticket" delay={0.1} data-status={status}>
      <p className="desk-panel-head">
        <span>{t("soc.contact.newTicket")}</span>
        <span className="ticket-id">{ticketId}</span>
      </p>

      {done ? (
        <div className="ticket-done" role="status">
          <span className="ticket-check" aria-hidden="true">
            <FiCheck />
          </span>
          <p className="ticket-done-title">
            {t("soc.contact.escalated", { id: ticketId })}
          </p>
          <p className="ticket-done-text">
            {status === "success"
              ? t("contact.form.success")
              : t("contact.form.mailto", { email: contactDetails.email })}
          </p>
          <button
            type="button"
            className="ticket-again"
            onClick={() => setStatus("idle")}
          >
            {t("soc.contact.another")}
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} aria-describedby="contact-feedback">
          <fieldset className="ticket-topics">
            <legend>{t("soc.contact.topic")}</legend>
            {TOPICS.map((key) => (
              <label key={key} className="ticket-topic">
                <input
                  type="radio"
                  name="topic-choice"
                  value={key}
                  checked={topic === key}
                  onChange={() => setTopic(key)}
                />
                <span>{t(`soc.contact.topics.${key}`)}</span>
              </label>
            ))}
          </fieldset>
          <div className="ticket-row">
            <label className="float">
              <input
                name="name"
                required
                autoComplete="name"
                maxLength={80}
                placeholder=" "
              />
              <span>{t("contact.form.name")}</span>
            </label>
            <label className="float">
              <input
                name="email"
                type="email"
                required
                autoComplete="email"
                maxLength={120}
                placeholder=" "
              />
              <span>{t("contact.form.email")}</span>
            </label>
          </div>
          <label className="float float-area">
            <textarea
              name="message"
              required
              minLength={10}
              maxLength={2000}
              rows={5}
              placeholder=" "
              onChange={(event) => setLength(event.target.value.length)}
            />
            <span>{t("contact.form.message")}</span>
            <small className="ticket-count" aria-hidden="true">
              {length} / 2000
            </small>
          </label>
          <div className="honeypot" aria-hidden="true">
            <input
              type="text"
              name="_gotcha"
              tabIndex={-1}
              autoComplete="off"
            />
          </div>
          <div className="ticket-foot">
            <button
              type="submit"
              className="ticket-send"
              disabled={status === "sending"}
            >
              <span>
                {t(
                  status === "sending"
                    ? "contact.form.sending"
                    : "soc.contact.send",
                )}
              </span>
              <span aria-hidden="true">→</span>
              <span className="ticket-progress" aria-hidden="true" />
            </button>
            <p className="ticket-privacy">{t("contact.form.privacy")}</p>
          </div>
          <p id="contact-feedback" className="ticket-error" role="status">
            {status === "error"
              ? t("contact.form.error", { email: contactDetails.email })
              : ""}
          </p>
        </form>
      )}
    </FadeIn>
  );
}

export function Contact() {
  const { t } = useTranslation();
  return (
    <section
      id="contact"
      className="section"
      data-depth
      aria-labelledby="contact-title"
    >
      <Ghost text={t("soc.contact.eyebrow")} />
      <FadeIn className="desk-head">
        <p className="eyebrow">{t("soc.contact.eyebrow")}</p>
        <h2 id="contact-title" className="desk-title">
          <SplitWords text={t("soc.contact.title")} />
        </h2>
      </FadeIn>
      <ThreatGlobe />
      <div className="desk">
        <DirectLines />
        <Ticket />
      </div>
    </section>
  );
}
