import { useEffect, useMemo, useRef, useState } from "react";
import mermaid from "mermaid";

let mermaidInited = false;

function initMermaidOnce() {
  if (mermaidInited) return;

  mermaid.initialize({
    startOnLoad: false,
    securityLevel: "loose",
    theme: "dark",
  });

  mermaidInited = true;
}

function stripBOM(s) {
  return String(s ?? "").replace(/^\uFEFF/, "");
}

export default function Mermaid({ code }) {
  const ref = useRef(null);
  const [error, setError] = useState(null);

  const id = useMemo(() => `mmd-${Math.random().toString(16).slice(2)}`, []);

  useEffect(() => {
    initMermaidOnce();
    setError(null);

    const el = ref.current;
    if (!el) return;

    const src = stripBOM(code).trim();
    if (!src) {
      el.innerHTML = "";
      setError("Empty mermaid code");
      return;
    }

    // важно: чтобы были размеры для layout
    el.style.minHeight = "1px";

    (async () => {
      try {
        // заставляем Mermaid валидировать
        mermaid.parse(src);

        // ✅ КЛЮЧ: передаём контейнер в render
        const out = await mermaid.render(id, src, el);

        // Mermaid может вернуть svg строкой
        if (out?.svg) {
          el.innerHTML = out.svg;
          out.bindFunctions?.(el);
        } else {
          el.innerHTML = "";
          setError("Mermaid returned empty output");
        }
      } catch (e) {
        el.innerHTML = "";
        setError(String(e?.message || e));
      }
    })();
  }, [code, id]);

  return (
    <div className="diagram">
      <div className="diagramInner" ref={ref} />
      {error ? (
        <div className="diagramError">
          <div className="diagramErrorTitle">Mermaid render error</div>
          <pre className="codeblock">
            <code>{error}</code>
          </pre>
          <pre className="codeblock">
            <code>{String(code || "")}</code>
          </pre>
        </div>
      ) : null}
    </div>
  );
}
