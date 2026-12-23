"use client";

import { useEffect, useRef, useState } from "react";
import { Moon, Sun } from "lucide-react";

export default function ThemeToggle() {
  const [status, setStatus] = useState("");
  const statusTimer = useRef<number | null>(null);
  const sessionChoice = useRef(false);

  useEffect(() => {
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const handleSystemChange = (event: MediaQueryListEvent) => {
      let saved: string | null = null;
      try { saved = localStorage.getItem("theme"); } catch { /* Storage may be unavailable. */ }
      if (sessionChoice.current || saved === "light" || saved === "dark") return;
      document.documentElement.classList.toggle("dark", event.matches);
      document.documentElement.style.colorScheme = event.matches ? "dark" : "light";
    };
    media.addEventListener("change", handleSystemChange);
    return () => {
      media.removeEventListener("change", handleSystemChange);
      if (statusTimer.current !== null) window.clearTimeout(statusTimer.current);
    };
  }, []);

  function toggleTheme() {
    const root = document.documentElement;
    const dark = !root.classList.contains("dark");
    sessionChoice.current = true;
    root.classList.toggle("dark", dark);
    root.style.colorScheme = dark ? "dark" : "light";
    try { localStorage.setItem("theme", dark ? "dark" : "light"); } catch { /* Keep the current session choice. */ }
    setStatus(dark ? "Dark theme enabled." : "Light theme enabled.");
    if (statusTimer.current !== null) window.clearTimeout(statusTimer.current);
    statusTimer.current = window.setTimeout(() => setStatus(""), 3000);
  }

  return (
    <>
      <button type="button" onClick={toggleTheme} aria-label="Switch between light and dark theme" title="Switch theme" className="motion-control relative inline-flex size-11 shrink-0 items-center justify-center rounded-md border border-border text-foreground hover:bg-secondary">
        <Moon size={18} aria-hidden="true" className="theme-icon theme-icon-moon" />
        <Sun size={18} aria-hidden="true" className="theme-icon theme-icon-sun" />
      </button>
      <span role="status" className="sr-only">{status}</span>
    </>
  );
}

