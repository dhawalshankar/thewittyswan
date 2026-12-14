for (const code of document.querySelectorAll(".post-content pre code")) {
  const pre = code.closest("pre");
  if (!pre || code.closest(".language-mermaid")) continue;

  pre.classList.add("copyable-code");

  const button = document.createElement("button");
  button.type = "button";
  button.className = "code-copy-button";
  button.textContent = "Copy";
  button.setAttribute("aria-label", "Copy code");

  const wrapper = document.createElement("div");
  wrapper.className = "code-block-wrapper";
  pre.parentElement.insertBefore(wrapper, pre);
  wrapper.append(pre, button);

  button.addEventListener("click", async () => {
    button.disabled = true;
    try {
      await navigator.clipboard.writeText(code.textContent ?? "");
      button.textContent = "Copied";
      button.setAttribute("aria-label", "Code copied");
    } catch (error) {
      button.textContent = "Copy failed";
      button.setAttribute("aria-label", "Copy failed");
      console.error("Could not copy code block", error);
    } finally {
      window.setTimeout(() => {
        button.textContent = "Copy";
        button.setAttribute("aria-label", "Copy code");
        button.disabled = false;
      }, 2000);
    }
  });

}
