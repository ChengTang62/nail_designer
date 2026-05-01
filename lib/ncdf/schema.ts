export type Swatch = { id: string; hex: `#${string}`; code?: string; name?: string };
export type ShapeId = 'oval'|'square'; export type TextureId = 'matte'|'pearl';
export type FingerId = 'thumb'|'index'|'middle'|'ring'|'pinky';

export type GraphicLayer =
  | { kind:'ellipse'; color:string; cx:number; cy:number; rx:number; ry:number; rot?:number; z?:number; opacity?:number }
  | { kind:'rect';    color:string; x:number; y:number; w:number; h:number; r?:number; rot?:number; z?:number; opacity?:number }
  | { kind:'stripe';  color:string; x:number; y:number; w:number; h:number; rot:number; z?:number; opacity?:number }
  | { kind:'dotsGrid';color:string; radiusPct:number; spacingPct:number; offset?:'none'|'brick'; z?:number; opacity?:number };

export type Decoration = {
  id: string; type: 'gem'|'flower'; color?: string;
  x: number; y: number; rot: number; scale: number; z?: number;
  material?: 'glass'|'resin'|'metal'; heightMm?: number;
};

export type FingerDesign = {
  id: FingerId;
  shape: { id: ShapeId; frameMm?: { widthMm:number; heightMm:number } };
  texture: { id: TextureId };
  base: { color: string };
  graphics: GraphicLayer[];
  decorations: Decoration[];
};

export type NCDFv02 = {
  version: 'ncdf-0.2';
  meta: { app:'NailCanvas'; createdAt:string; units:'pct' };
  palette: Swatch[];
  fingers: FingerDesign[];
  notes?: string;
};