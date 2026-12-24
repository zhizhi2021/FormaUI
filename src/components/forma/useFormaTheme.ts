import { useEffect, useState } from "react";

import type { FormaAccent, FormaTheme } from "../../styles/palette";

export { FORMA_PALETTE } from "../../styles/palette";
export type { FormaAccent, FormaTheme, FormaPaletteTokens } from "../../styles/palette";

const STORAGE_THEME = "forma-theme";
const STORAGE_ACCENT = "forma-accent";

function readStoredTheme(fallback: FormaTheme): FormaTheme {
  if (typeof window === "undefined") return fallback;
  try {
    const value = window.localStorage.getItem(STORAGE_THEME);
    if (value === "light" || value === "dark") return value;
  } catch {
    // Ignore storage access errors
  }
  return fallback;
}

function readStoredAccent(fallback: FormaAccent): FormaAccent {
  if (typeof window === "undefined") return fallback;
  try {
    const value = window.localStorage.getItem(STORAGE_ACCENT);
    if (value === "glacier" || value === "mono") return value;
  } catch {
    // Ignore storage access errors
  }
  return fallback;
}

export function useFormaTheme(
  defaultTheme: FormaTheme = "light",
  defaultAccent: FormaAccent = "glacier"
) {
  const [theme, setTheme] = useState<FormaTheme>(() =>
    readStoredTheme(defaultTheme)
  );

  const [accent, setAccent] = useState<FormaAccent>(() =>
    readStoredAccent(defaultAccent)
  );

  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute("data-theme", theme);
    root.style.colorScheme = theme;
    try {
      window.localStorage.setItem(STORAGE_THEME, theme);
    } catch {
      // Ignore storage access errors
    }
  }, [theme]);

  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute("data-accent", accent);
    try {
      window.localStorage.setItem(STORAGE_ACCENT, accent);
    } catch {
      // Ignore storage access errors
    }
  }, [accent]);

  const toggleTheme = () =>
    setTheme((prev) => (prev === "light" ? "dark" : "light"));

  return { theme, setTheme, toggleTheme, accent, setAccent };
}
