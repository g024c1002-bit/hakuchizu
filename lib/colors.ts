export const ACCENT_COLORS = [
  { name: "朱", value: "#A85D4E" },
  { name: "藍", value: "#647F8C" },
  { name: "抹茶", value: "#81907A" },
  { name: "山吹", value: "#B99B6B" },
  { name: "紫", value: "#97879B" },
] as const;

export type AccentColor = (typeof ACCENT_COLORS)[number];
