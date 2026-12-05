"use client";

import { useEffect, useState } from "react";

const KEY = "weaktopic-theme";

export function ThemeToggle() {
  const [theme, setTheme] = useState<"light" | "dark">("light");

  useEffect(() => {
    const current = document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
    setTheme(current);
  }, []);

  function toggle() {
    const next = theme === "light" ? "dark" : "light";
    document.documentElement.setAttribute("data-theme", next);
    localStorage.setItem(KEY, next);
    setTheme(next);
  }

  return (
    <button type="button" className="btn btn-small" onClick={toggle} aria-pressed={theme === "dark"}>
      {theme === "dark" ? "Day paper" : "Night paper"}
    </button>
  );
}
