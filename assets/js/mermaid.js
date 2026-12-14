import mermaid from "https://cdn.jsdelivr.net/npm/mermaid@11/dist/mermaid.esm.min.mjs";

const candidates = [...document.querySelectorAll(".language-mermaid")].filter(
  (element) => !element.parentElement?.closest(".language-mermaid"),
);
const diagrams = candidates.map((candidate) => {
  const source = candidate.matches("code") ? candidate : candidate.querySelector("code") ?? candidate;
  const diagram = document.createElement("div");
  diagram.className = "mermaid";
  diagram.textContent = source.textContent ?? "";
  candidate.replaceWith(diagram);
  return diagram;
});

if (diagrams.length > 0) {
  mermaid.initialize({ startOnLoad: false, securityLevel: "strict" });
  await mermaid.run({ nodes: diagrams });
}
