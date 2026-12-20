const root = document.documentElement;
const toggleButtons = document.querySelectorAll(".theme-toggle");
const storageKey = "thewittyswan-theme";

function getTheme() {
  return root.dataset.theme === "dark" ? "dark" : "light";
}

function updateButtons(theme) {
  const isDark = theme === "dark";
  toggleButtons.forEach((button) => {
    button.setAttribute("aria-label", isDark ? "Switch to light theme" : "Switch to dark theme");
    button.setAttribute("title", isDark ? "Switch to light theme" : "Switch to dark theme");
    button.setAttribute("aria-pressed", String(isDark));
    const icon = button.querySelector(".theme-toggle-icon");
    if (icon) icon.textContent = isDark ? "☀" : "☾";
  });
}

updateButtons(getTheme());

toggleButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const nextTheme = getTheme() === "dark" ? "light" : "dark";
    root.dataset.theme = nextTheme;
    try {
      localStorage.setItem(storageKey, nextTheme);
    } catch (_) {}
    updateButtons(nextTheme);
  });
});
