import renderMathInElement from "https://cdn.jsdelivr.net/npm/katex@0.19.3/dist/contrib/auto-render.mjs";

const postContent = document.querySelector(".post-content");

if (postContent) {
  renderMathInElement(postContent, {
    delimiters: [
      { left: "\\[", right: "\\]", display: true },
      { left: "\\(", right: "\\)", display: false },
      { left: "$$", right: "$$", display: true },
    ],
    ignoredTags: ["script", "noscript", "style", "textarea", "pre", "code", "option"],
    throwOnError: false,
  });
}
