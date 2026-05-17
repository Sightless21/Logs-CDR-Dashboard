"use client";

import { useTheme as useNextTheme } from "next-themes";

export function useTheme() {
  const { theme, setTheme, resolvedTheme } = useNextTheme();

  const isDark = resolvedTheme === "dark";
  const isLight = resolvedTheme === "light";

  return {
    theme,
    setTheme,
    resolvedTheme,
    isDark,
    isLight,
    toggle: () => setTheme(isDark ? "light" : "dark"),
  };
}
