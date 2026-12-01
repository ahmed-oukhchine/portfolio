import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";

import { skillCategories } from "@/data/skills";
import { usePrefersReducedMotion } from "@/hooks/useMotion";

/*
 * The toolkit as a 3D sphere: every tool floats on a globe that turns on its
 * own; drag it to spin it (it keeps the momentum), hover a category in the
 * legend to light up its tools.
 *
 * Steered from outside: <ToolSphere focus="cybersecurity" legend={false} />
 * lights that category and turns the globe until its tools face the viewer.
 *
 * It is a picture of the list that follows it, so it is hidden from screen
 * readers; the cards underneath carry the same content.
 */

const ITEMS = skillCategories.flatMap((category, c) =>
  category.items.map((item) => ({ ...item, category: category.id, c })),
);
const HUES = ["#22b8cf", "#ef5b5b", "#8b7cf6", "#2fbf71", "#f2a93b"];

/** Even points on a sphere (Fibonacci lattice). */
const POINTS = ITEMS.map((_, i) => {
  const y = 1 - ((i + 0.5) / ITEMS.length) * 2;
  const r = Math.sqrt(1 - y * y);
  const a = i * Math.PI * (3 - Math.sqrt(5));
  return [Math.cos(a) * r, y, Math.sin(a) * r];
});

/** For each category, the turn (around Y, then X) that brings its tools to the front. */
const FACING = Object.fromEntries(
  skillCategories.map((category) => {
    const own = POINTS.filter((_, i) => ITEMS[i].category === category.id);
    const [x, y, z] = own.reduce(
      (sum, p) => sum.map((v, k) => v + p[k]),
      [0, 0, 0],
    );
    const ay = Math.atan2(-x, z);
    const ax = Math.atan2(y, Math.hypot(x, z));
    return [category.id, { ax, ay }];
  }),
);

export function ToolSphere({ focus: focusProp, legend = true }) {
  const { t } = useTranslation();
  const reduced = usePrefersReducedMotion();
  const stageRef = useRef(null);
  const labelsRef = useRef([]);
  const [hovered, setFocus] = useState(null);
  const focus = focusProp === undefined ? hovered : focusProp;
  const focusRef = useRef(focus);
  useEffect(() => {
    focusRef.current = focus;
  }, [focus]);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return undefined;
    let ax = -0.35;
    let ay = 0;
    let vx = 0;
    let vy = reduced ? 0 : 0.0035;
    let dragging = false;
    let lastX = 0;
    let lastY = 0;
    let frame = 0;
    let visible = true;

    const draw = () => {
      const radius = Math.min(stage.clientWidth * 0.36, 190);
      const cx = Math.cos(ax);
      const sx = Math.sin(ax);
      const cy = Math.cos(ay);
      const sy = Math.sin(ay);
      POINTS.forEach(([x, y, z], i) => {
        // Turn around Y, then X.
        const x1 = x * cy + z * sy;
        const z1 = -x * sy + z * cy;
        const y2 = y * cx - z1 * sx;
        const z2 = y * sx + z1 * cx;
        const near = (z2 + 1) / 2; // 0 back → 1 front
        const el = labelsRef.current[i];
        if (!el) return;
        el.style.transform = `translate3d(${(x1 * radius).toFixed(1)}px, ${(y2 * radius).toFixed(1)}px, ${(z2 * radius).toFixed(1)}px) scale(${(0.7 + near * 0.45).toFixed(3)})`;
        el.style.opacity = (0.18 + near * 0.82).toFixed(3);
        el.style.zIndex = String(Math.round(near * 100));
      });
      stage.style.setProperty("--ax", `${ax}rad`);
      stage.style.setProperty("--ay", `${ay}rad`);
    };

    const tick = () => {
      frame = requestAnimationFrame(tick);
      const facing = FACING[focusRef.current];
      if (!dragging && facing) {
        // Turn the shortest way round until the category faces us.
        const delta = Math.atan2(
          Math.sin(facing.ay - ay),
          Math.cos(facing.ay - ay),
        );
        ay += delta * 0.06;
        ax += (facing.ax - ax) * 0.06;
        vy = 0;
        vx = 0;
      } else if (!dragging) {
        ay += vy;
        ax += vx;
        // Drift back to the cruising spin after a throw.
        vy += ((reduced ? 0 : 0.0035) - vy) * 0.02;
        vx *= 0.95;
        ax += (-0.35 - ax) * 0.01;
      }
      draw();
    };
    const start = () => {
      if (!frame && visible && !document.hidden)
        frame = requestAnimationFrame(tick);
    };
    const stop = () => {
      cancelAnimationFrame(frame);
      frame = 0;
    };

    const onDown = (event) => {
      dragging = true;
      lastX = event.clientX;
      lastY = event.clientY;
      stage.setPointerCapture(event.pointerId);
      stage.dataset.dragging = "true";
      start();
    };
    const onMove = (event) => {
      if (!dragging) return;
      const dx = event.clientX - lastX;
      const dy = event.clientY - lastY;
      lastX = event.clientX;
      lastY = event.clientY;
      vy = dx * 0.006;
      vx = -dy * 0.006;
      ay += vy;
      ax = Math.max(-1.2, Math.min(1.2, ax + vx));
    };
    const onUp = () => {
      dragging = false;
      stage.dataset.dragging = "false";
    };

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) start();
      else stop();
    });
    observer.observe(stage);
    const onVisibility = () => (document.hidden ? stop() : start());
    document.addEventListener("visibilitychange", onVisibility);
    stage.addEventListener("pointerdown", onDown);
    stage.addEventListener("pointermove", onMove);
    stage.addEventListener("pointerup", onUp);
    stage.addEventListener("pointercancel", onUp);
    draw();
    start();

    return () => {
      stop();
      observer.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      stage.removeEventListener("pointerdown", onDown);
      stage.removeEventListener("pointermove", onMove);
      stage.removeEventListener("pointerup", onUp);
      stage.removeEventListener("pointercancel", onUp);
    };
  }, [reduced]);

  return (
    <div className="sphere-wrap" data-legend={legend} aria-hidden="true">
      {legend ? (
        <ul className="sphere-legend">
          {skillCategories.map((category, c) => (
            <li
              key={category.id}
              style={{ "--hue": HUES[c] }}
              data-active={focus === category.id}
              onPointerEnter={() => setFocus(category.id)}
              onPointerLeave={() => setFocus(null)}
            >
              <span className="sphere-dot" />
              {t(`arsenal.categories.${category.id}.title`)}
              <small>{category.items.length}</small>
            </li>
          ))}
          <li className="sphere-tip">{t("soc.toolkit.drag")}</li>
        </ul>
      ) : null}
      <div ref={stageRef} className="sphere-stage" data-focus={focus ?? ""}>
        <div className="sphere-rings">
          <span />
          <span />
          <span />
          <span />
        </div>
        <div className="sphere-core">
          <strong>{ITEMS.length}</strong>
          <small>{t("soc.toolkit.tools")}</small>
        </div>
        {ITEMS.map((item, i) => (
          <span
            key={item.id}
            ref={(el) => {
              labelsRef.current[i] = el;
            }}
            className="sphere-label"
            data-category={item.category}
            data-dim={focus && focus !== item.category ? "true" : "false"}
            style={{ "--hue": HUES[item.c] }}
          >
            {item.name ?? t(item.nameKey)}
          </span>
        ))}
      </div>
    </div>
  );
}
