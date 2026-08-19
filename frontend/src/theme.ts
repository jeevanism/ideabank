import { useState, useEffect } from "react";

export interface ThemeOption {
  id: string;
  name: string;
  category: "dark" | "light";
  previewColors: string[]; // [bg, surface, accent, text]
  description: string;
}

export const THEMES: ThemeOption[] = [
  {
    id: "warm-paper",
    name: "Warm Parchment",
    category: "light",
    previewColors: ["#fbfaf7", "#ffffff", "#2c2520", "#1c1917"],
    description: "Clean cream paper, warm grey & ink black",
  },
];

export function useTheme() {
  const [theme, setTheme] = useState<string>(() => {
    return localStorage.getItem("ideabank_theme") || "bronze-olive";
  });

  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute("data-theme", theme);
    localStorage.setItem("ideabank_theme", theme);
  }, [theme]);

  return { theme, setTheme, themes: THEMES };
}
