import { useEffect, useRef } from "react";
import { FiActivity, FiBookOpen, FiBriefcase } from "react-icons/fi";
import { useTranslation } from "react-i18next";

import { FadeIn, Ghost, SplitWords } from "@/components/soc/Sections";
import { educationEntries, experienceEntries } from "@/data/experience";
import { usePrefersReducedMotion } from "@/hooks/useMotion";

/*
 * Experience and education as a journey: a line of light curves down the
 * section and draws itself as you scroll, a comet rides it, and each
 * milestone lights up (with a ripple) as the comet reaches it, its card
 * gliding in from the side. All of it eases toward the scroll position, so
 * it moves smoothly whatever the wheel or trackpad does.
 *
 * Order: education first, then the hands-on work (no dates are invented;
 * entries without confirmed dates show their duration).
 */

const STOPS = [
  ...[...educationEntries]
    .reverse()
    .map((entry) => ({ ...entry, kind: "edu" })),
  ...[...experienceEntries]
    .reverse()
    .map((entry) => ({
      ...entry,
      kind: entry.id === "siren" ? "project" : "intern",
    })),
];
const ICONS = { edu: FiBookOpen, intern: FiBriefcase, project: FiActivity };

/** The path through the milestone nodes: S-curves swinging left and right. */
function buildPath(points, swing) {
  const segments = [];
  for (let i = 1; i < points.length; i += 1) {
    const [x0, y0] = points[i - 1];
    const [x1, y1] = points[i];
    const dy = y1 - y0;
    const side = i % 2 ? 1 : -1;
    segments.push(
      `C ${x0 + side * swing} ${y0 + dy * 0.35}, ${x1 + side * swing} ${y1 - dy * 0.35}, ${x1} ${y1}`,
    );
  }
  return segments;
}

function useJourney(rootRef, enabled) {
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return undefined;
    const svg = root.querySelector(".journey-svg");
    const base = root.querySelector(".journey-base");
    const lit = root.querySelector(".journey-lit");
    const comet = root.querySelector(".journey-comet");
    const rows = [...root.querySelectorAll(".journey-row")];
    let length = 0;
    let stops = [];
    let frame = 0;
    let shown = 0;
    let visible = false;

    const layout = () => {
      const box = root.getBoundingClientRect();
      const narrow = box.width < 760;
      const points = rows.map((row) => {
        const node = row.querySelector(".journey-node").getBoundingClientRect();
        return [
          node.left + node.width / 2 - box.left,
          node.top + node.height / 2 - box.top,
        ];
      });
      const start = [points[0][0], 0];
      const end = [points[points.length - 1][0], box.height];
      const all = [start, ...points, end];
      const segments = buildPath(
        all,
        narrow ? 0 : Math.min(140, box.width * 0.1),
      );
      svg.setAttribute("viewBox", `0 0 ${box.width} ${box.height}`);
      // Where along the path each milestone sits.
      stops = [];
      let d = `M ${start[0]} ${start[1]}`;
      segments.forEach((segment, i) => {
        d += ` ${segment}`;
        if (i < points.length) {
          base.setAttribute("d", d);
          stops.push(base.getTotalLength());
        }
      });
      base.setAttribute("d", d);
      lit.setAttribute("d", d);
      length = base.getTotalLength();
      lit.style.strokeDasharray = `${length} ${length}`;
    };

    const draw = (p) => {
      const at = p * length;
      lit.style.strokeDashoffset = String(length - at);
      const point = base.getPointAtLength(Math.max(0, at));
      comet.setAttribute(
        "transform",
        `translate(${point.x.toFixed(1)} ${point.y.toFixed(1)})`,
      );
      comet.style.opacity = p > 0.002 && p < 0.998 ? "1" : "0";
      rows.forEach((row, i) => {
        row.dataset.lit = at >= stops[i] - 4;
      });
    };

    const target = () => {
      const rect = root.getBoundingClientRect();
      const vh = window.innerHeight;
      return Math.min(1, Math.max(0, (vh * 0.62 - rect.top) / rect.height));
    };

    const tick = () => {
      frame = 0;
      const goal = target();
      shown += (goal - shown) * 0.09;
      if (Math.abs(goal - shown) < 0.0004) shown = goal;
      draw(shown);
      if (visible && shown !== goal) frame = requestAnimationFrame(tick);
    };
    const wake = () => {
      if (!frame && visible) frame = requestAnimationFrame(tick);
    };

    layout();
    if (!enabled) {
      draw(1);
      return undefined;
    }
    shown = target();
    draw(shown);
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      wake();
    });
    observer.observe(root);
    const resizer = new ResizeObserver(() => {
      layout();
      draw(shown);
    });
    resizer.observe(root);
    window.addEventListener("scroll", wake, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      resizer.disconnect();
      window.removeEventListener("scroll", wake);
    };
  }, [rootRef, enabled]);
}

export function EventLog() {
  const { t } = useTranslation();
  const reduced = usePrefersReducedMotion();
  const rootRef = useRef(null);
  useJourney(rootRef, !reduced);

  return (
    <section
      id="experience"
      className="section"
      data-depth
      aria-labelledby="log-title"
    >
      <Ghost text={t("soc.log.eyebrow")} />
      <FadeIn className="journey-head">
        <p className="eyebrow">04 · {t("soc.log.eyebrow")}</p>
        <h2 id="log-title" className="journey-title">
          <SplitWords text={t("soc.log.title")} />
        </h2>
        <p className="journey-intro">{t("experience.intro")}</p>
      </FadeIn>

      <div ref={rootRef} className="journey">
        <svg
          className="journey-svg"
          aria-hidden="true"
          preserveAspectRatio="none"
        >
          <defs>
            <linearGradient id="journey-grad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#8b7cf6" />
              <stop offset="55%" stopColor="#22b8cf" />
              <stop offset="100%" stopColor="#2fbf71" />
            </linearGradient>
            <radialGradient id="journey-glow">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="1" />
              <stop offset="35%" stopColor="#22b8cf" stopOpacity=".8" />
              <stop offset="100%" stopColor="#22b8cf" stopOpacity="0" />
            </radialGradient>
          </defs>
          <path className="journey-base" />
          <path className="journey-lit" stroke="url(#journey-grad)" />
          <g className="journey-comet">
            <circle r="26" fill="url(#journey-glow)" />
            <circle r="4" className="journey-comet-core" />
          </g>
        </svg>

        <ol className="journey-list">
          {STOPS.map((stop, i) => {
            const Icon = ICONS[stop.kind];
            const base = `experience.items.${stop.id}`;
            return (
              <li
                key={stop.id}
                className="journey-row"
                data-side={i % 2 ? "right" : "left"}
                data-kind={stop.kind}
                data-lit="false"
              >
                <article className="journey-card">
                  <div className="journey-card-top">
                    <span className="journey-chip">
                      {t(`soc.log.kinds.${stop.kind}`)}
                    </span>
                    <span className="journey-period">
                      {t(`${base}.period`)}
                    </span>
                  </div>
                  <h3>{t(`${base}.title`)}</h3>
                  <p className="journey-org">{t(`${base}.org`)}</p>
                  {stop.summary ? (
                    <p className="journey-summary">{t(`${base}.summary`)}</p>
                  ) : null}
                  {stop.tags.length ? (
                    <ul className="tag-list">
                      {stop.tags.map((tag) => (
                        <li key={tag}>{tag}</li>
                      ))}
                    </ul>
                  ) : null}
                  {stop.link ? (
                    <a className="journey-link" href={stop.link.href}>
                      {t(stop.link.labelKey)} →
                    </a>
                  ) : null}
                </article>
                <span className="journey-node" aria-hidden="true">
                  <Icon />
                </span>
                <span className="journey-echo" aria-hidden="true">
                  {t(`${base}.period`)}
                </span>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
