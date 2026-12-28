/** Design tokens. Mirrors the :root and [data-theme=dark] variables in apps/web/app/globals.css: change both together. */
export const colors = {
  light: { bg: "#edf1f6", surface: "#ffffff", surface2: "#e2e9f2", surface3: "#cfdaea", text: "#0b1220", text2: "#3d4a63", accent: "#2451e6", success: "#0e8a5f", danger: "#b3261e", warning: "#e04a26", pink: "#e04a26" },
  dark: { bg: "#0a0f1c", surface: "#121a2e", surface2: "#1a2540", surface3: "#26355a", text: "#eef3ff", text2: "#b9c6e2", accent: "#7ea2ff", success: "#3ecf97", danger: "#f2b8b5", warning: "#ff9a7a", pink: "#ff9a7a" },
};
export type Colors = typeof colors.light;
export const radius = { card: 20, button: 14 };
