export const PRESETS = [
  { id: "blossom", title: "Blossom Minimal", file: "/presets/blossom.ncdf.json" },
  { id: "pearl_dots", title: "Pearl Dots", file: "/presets/pearl_dots.ncdf.json" },
  { id: "stripe_gem", title: "Stripe + Gem", file: "/presets/stripe_gem.ncdf.json" }
] as const;

export type PresetId = typeof PRESETS[number]["id"];