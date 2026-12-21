/** Design tokens. Mirrors the :root and [data-theme=dark] variables in apps/web/app/globals.css: change both together. */
export const colors = {
  light: { bg: "#f7f3ea", surface: "#fffdf8", surface2: "#f0e9da", surface3: "#e7dfd0", text: "#1c1917", text2: "#57534e", accent: "#166534", success: "#166534", danger: "#b3261e", warning: "#c2410c", pink: "#c2410c" },
  dark: { bg: "#171512", surface: "#211e1a", surface2: "#2b2721", surface3: "#38322a", text: "#f5f0e6", text2: "#c9c2b4", accent: "#7fc98f", success: "#7fc98f", danger: "#f2b8b5", warning: "#f0a06a", pink: "#f0a06a" },
};
export type Colors = typeof colors.light;
export const radius = { card: 16, button: 12 };
