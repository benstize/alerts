import Mermaid from "./Mermaid.jsx";

function extractMermaid(md) {
  const s = String(md || "");

  // 1) normal fenced block
  let m = s.match(/```mermaid\s*([\s\S]*?)\s*```/i);
  if (m) return m[1].trim();

  // 2) sometimes people accidentally use 1 backtick or broken fences
  m = s.match(/`{1,2}\s*mermaid\s*([\s\S]*)/i);
  if (m) return m[1].trim();

  // 3) fallback: if file looks like mermaid code, just render it
  const looksLikeMermaid =
    /sequenceDiagram|flowchart|classDiagram|stateDiagram|erDiagram|gantt/i.test(s);
  if (looksLikeMermaid) return s.trim();

  return "";
}

export default function MermaidFromFile({ content }) {
  const code = extractMermaid(content);

  if (!code) {
    return (
      <div className="diagram">
        <div className="diagramError">
          <div className="diagramErrorTitle">No mermaid code found</div>
          <pre className="codeblock">
            <code>{String(content || "")}</code>
          </pre>
        </div>
      </div>
    );
  }

  return <Mermaid code={code} />;
}
