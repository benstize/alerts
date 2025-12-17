import { useEffect, useMemo, useRef, useState } from "react";

function clamp(n, a, b) {
  return Math.max(a, Math.min(b, n));
}

export default function Tabs({ tabs, active, onChange }) {
  const scrollerRef = useRef(null);
  const [canLeft, setCanLeft] = useState(false);
  const [canRight, setCanRight] = useState(false);

  const activeIndex = useMemo(
    () => tabs.findIndex((t) => t.id === active),
    [tabs, active]
  );

  function updateArrows() {
    const el = scrollerRef.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    setCanLeft(el.scrollLeft > 2);
    setCanRight(el.scrollLeft < max - 2);
  }

  useEffect(() => {
    updateArrows();
    const el = scrollerRef.current;
    if (!el) return;

    const onScroll = () => updateArrows();
    el.addEventListener("scroll", onScroll, { passive: true });

    const ro = new ResizeObserver(() => updateArrows());
    ro.observe(el);

    return () => {
      el.removeEventListener("scroll", onScroll);
      ro.disconnect();
    };
  }, []);

  // всегда делаем active таб видимым
  useEffect(() => {
    const el = scrollerRef.current;
    if (!el) return;
    const btn = el.querySelector(`[data-tab-id="${active}"]`);
    if (!btn) return;

    btn.scrollIntoView({
      behavior: "smooth",
      inline: "center",
      block: "nearest",
    });
  }, [active]);

  function scrollByDir(dir) {
    const el = scrollerRef.current;
    if (!el) return;
    const delta = Math.round(el.clientWidth * 0.65) * dir;
    el.scrollTo({ left: el.scrollLeft + delta, behavior: "smooth" });
  }

  return (
    <div className="tabsWrap">
      <div className="tabsBar">
        {canLeft ? (
          <button
            className="tabsArrow left"
            type="button"
            onClick={() => scrollByDir(-1)}
            aria-label="Scroll tabs left"
          >
            ‹
          </button>
        ) : null}

        {canRight ? (
          <button
            className="tabsArrow right"
            type="button"
            onClick={() => scrollByDir(1)}
            aria-label="Scroll tabs right"
          >
            ›
          </button>
        ) : null}

        <nav className="tabs" ref={scrollerRef}>
          {tabs.map((t, i) => (
            <button
              key={t.id}
              data-tab-id={t.id}
              className={`tabBtn ${active === t.id ? "active" : ""}`}
              onClick={() => onChange(t.id)}
              type="button"
              aria-current={active === t.id ? "page" : undefined}
            >
              {t.label}
            </button>
          ))}
        </nav>

        {canRight ? <div className="tabsFadeR" /> : null}
      </div>
    </div>
  );
}
