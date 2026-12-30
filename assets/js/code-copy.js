async function copyText(text) {
  if (window.isSecureContext && navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text);
    return;
  }
  // Fallback for non-secure contexts / older browsers without the
  // async Clipboard API.
  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.setAttribute("readonly", "");
  textarea.style.position = "fixed";
  textarea.style.opacity = "0";
  document.body.append(textarea);
  textarea.select();
  try {
    if (!document.execCommand("copy")) {
      throw new Error("Copy command was rejected");
    }
  } finally {
    textarea.remove();
  }
}

for (const code of document.querySelectorAll(".post-content pre code")) {
  const pre = code.closest("pre");
  if (!pre || code.closest(".language-mermaid")) continue;
  pre.classList.add("copyable-code");

  const button = document.createElement("button");
  button.type = "button";
  button.className = "code-copy-button";
  button.textContent = "Copy";
  button.setAttribute("aria-label", "Copy code");

  // Visually hidden live region so screen readers announce the result;
  // changing the button label alone is not reliably announced.
  const status = document.createElement("span");
  status.className = "code-copy-status";
  status.setAttribute("role", "status");
  status.setAttribute("aria-live", "polite");
  status.style.position = "absolute";
  status.style.width = "1px";
  status.style.height = "1px";
  status.style.overflow = "hidden";
  status.style.clipPath = "inset(50%)";
  status.style.whiteSpace = "nowrap";

  const wrapper = document.createElement("div");
  wrapper.className = "code-block-wrapper";
  pre.parentElement.insertBefore(wrapper, pre);
  wrapper.append(pre, button, status);

  let resetTimer;
  button.addEventListener("click", async () => {
    window.clearTimeout(resetTimer);
    button.disabled = true;
    status.textContent = "";
    try {
      await copyText(code.textContent ?? "");
      button.textContent = "Copied";
      button.setAttribute("aria-label", "Code copied");
      status.textContent = "Code copied to clipboard";
    } catch (error) {
      button.textContent = "Copy failed";
      button.setAttribute("aria-label", "Copy failed");
      status.textContent = "Copy failed";
      console.error("Could not copy code block", error);
    } finally {
      resetTimer = window.setTimeout(() => {
        button.textContent = "Copy";
        button.setAttribute("aria-label", "Copy code");
        button.disabled = false;
        status.textContent = "";
      }, 2000);
    }
  });
}
