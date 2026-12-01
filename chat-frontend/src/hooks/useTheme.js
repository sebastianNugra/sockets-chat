import { useSyncExternalStore } from "react";

// El tema vive en <html data-theme="light|dark">. Un script en index.html lo fija
// antes de pintar (sin parpadeo). Aquí solo se lee, se cambia y se guarda.
const KEY = "theme";
const root = document.documentElement;
const media = matchMedia("(prefers-color-scheme: dark)");

const saved = () => {
  try { return localStorage.getItem(KEY); } catch { return null; }
};

// Mientras la persona no haya elegido, se sigue el tema del sistema en vivo.
media.addEventListener("change", event => {
  if (saved() !== "light" && saved() !== "dark") {
    root.dataset.theme = event.matches ? "dark" : "light";
  }
});

function subscribe(callback) {
  const observer = new MutationObserver(callback);
  observer.observe(root, { attributes: true, attributeFilter: ["data-theme"] });
  return () => observer.disconnect();
}

const getTheme = () => (root.dataset.theme === "dark" ? "dark" : "light");

export function useTheme() {
  const theme = useSyncExternalStore(subscribe, getTheme);

  function toggleTheme() {
    const next = theme === "dark" ? "light" : "dark";
    root.dataset.theme = next;
    try { localStorage.setItem(KEY, next); } catch { /* modo privado: no se guarda */ }
  }

  return { theme, toggleTheme };
}
