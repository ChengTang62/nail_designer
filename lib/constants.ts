export const FINGERS = ['thumb','index','middle','ring','pinky'] as const;

export const SHAPES   = ['oval','square'] as const;
export const TEXTURES = ['matte','pearl'] as const;
export const PATTERNS = ['none','dots','stripes'] as const;
export const DECOS    = ['gem','flower'] as const;

export const COLORS = {
  nude: '#EBD9E2',
  milk: '#F8F5F2',
} as const;

export type BaseColorId = keyof typeof COLORS;
export type ShapeId    = typeof SHAPES[number];
export type TextureId  = typeof TEXTURES[number];
export type PatternId  = typeof PATTERNS[number];
export type DecoId     = typeof DECOS[number];
export type FingerId   = typeof FINGERS[number];