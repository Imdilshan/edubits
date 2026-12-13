const STORAGE_KEY = "theme";

export function initializeTheme() {
  let theme = window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  try {
    const saved = localStorage.getItem(STORAGE_KEY) ?? localStorage.getItem("edubits:landing-theme");
    if (saved === "light" || saved === "dark") theme = saved;
  } catch {
    // Storage may be disabled. Keep the system preference.
  }
  document.documentElement.dataset.theme = theme;
}

export function getTheme() {
  return document.documentElement.getAttribute("data-theme") || "light";
}

export function setTheme(theme) {
  document.documentElement.dataset.theme = theme;
  try {
    localStorage.setItem(STORAGE_KEY, theme);
  } catch {
    // Keep the selection for this page even if persistence is blocked.
  }
}

export function toggleTheme() {
  const next = getTheme() === "dark" ? "light" : "dark";
  setTheme(next);
  return next;
}