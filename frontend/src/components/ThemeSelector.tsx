import React, { useState, useRef, useEffect } from "react";
import { Palette, Check } from "lucide-react";
import { THEMES } from "../theme";

interface ThemeSelectorProps {
  currentTheme: string;
  onSelectTheme: (themeId: string) => void;
}

export const ThemeSelector: React.FC<ThemeSelectorProps> = ({
  currentTheme,
  onSelectTheme,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const selectedTheme = THEMES.find((t) => t.id === currentTheme) || THEMES[0];

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className="relative" ref={dropdownRef}>
      {/*<button
        onClick={() => setIsOpen(!isOpen)}
        className="px-3 py-2 bg-bg-surface hover:bg-bg-subtle text-text-body border border-border-main rounded-xl text-xs font-medium flex items-center gap-2 shadow-sm transition active:scale-95"
        title="Switch Theme"
      >
        <div className="flex items-center gap-1">
          <span
            className="w-2.5 h-2.5 rounded-full border border-black/20"
            style={{ backgroundColor: selectedTheme.previewColors[2] }}
          />
          <Palette size={14} className="text-text-dim" />
        </div>
        <span className="hidden sm:inline text-text-main font-semibold">
          {selectedTheme.name}
        </span>
      </button>*/}

      {isOpen && (
        <div className="absolute right-0 mt-2 w-64 bg-bg-elevated border border-border-main rounded-2xl shadow-2xl p-2 z-50 animate-in fade-in zoom-in-95 duration-150 backdrop-blur-xl">
          <div className="px-3 py-2 border-b border-border-subtle mb-1">
            <p className="text-xs font-bold text-text-main">Choose Theme</p>
            <p className="text-[10px] text-text-dim">
              Colors update instantly across the app
            </p>
          </div>

          <div className="space-y-1 max-h-72 overflow-y-auto pr-1">
            {THEMES.map((t) => {
              const isSelected = t.id === currentTheme;
              return (
                <button
                  key={t.id}
                  onClick={() => {
                    onSelectTheme(t.id);
                    setIsOpen(false);
                  }}
                  className={`w-full text-left px-3 py-2 rounded-xl flex items-center justify-between text-xs transition ${
                    isSelected
                      ? "bg-chip-bg text-text-main font-semibold border border-border-main"
                      : "text-text-body hover:bg-bg-surface hover:text-text-main"
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    {/* Color Swatch Dots */}
                    <div className="flex -space-x-1">
                      {t.previewColors.slice(0, 3).map((color, i) => (
                        <div
                          key={i}
                          className="w-3.5 h-3.5 rounded-full border border-black/30 shadow-sm"
                          style={{ backgroundColor: color }}
                        />
                      ))}
                    </div>
                    <div>
                      <div className="font-medium">{t.name}</div>
                      <div className="text-[10px] text-text-dim leading-tight">
                        {t.description}
                      </div>
                    </div>
                  </div>
                  {isSelected && <Check size={14} className="text-brand-btn" />}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
