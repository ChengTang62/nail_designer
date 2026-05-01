// lib/ncdf/validators.ts
import { FINGERS, SHAPES, TEXTURES, PATTERNS, DECOS, COLORS } from "@/lib/constants";
import type { NCDFv02 } from "./schema";

// ---------- v0.1 类型（与当前 Designer/Gallery 使用一致） ----------
export type BaseColorId = keyof typeof COLORS; // "nude" | "milk"
export type ShapeId = (typeof SHAPES)[number]; // "oval" | "square"
export type TextureId = (typeof TEXTURES)[number]; // "matte" | "pearl"
export type PatternId = (typeof PATTERNS)[number]; // "none" | "dots" | "stripes"
export type DecoId = (typeof DECOS)[number]; // "gem" | "flower"
export type FingerId = (typeof FINGERS)[number]; // "thumb" | ...

export type DecoItemV01 = {
  id: string;
  kind: DecoId;
  x: number; y: number; scale: number; rot: number;
};

export type FingerDesignV01 = {
  id: FingerId;
  shape: ShapeId;
  baseColor: BaseColorId;
  texture: TextureId;
  pattern: PatternId;
  decorations: DecoItemV01[];
};

export type NCDFv01 = {
  version: "ncdf-0.1";
  meta: { app: string; createdAt: string; units: "pct" };
  fingers: FingerDesignV01[];
};

// ---------- 工具 ----------
const clamp = (v:number, a:number, b:number) => Math.min(Math.max(v, a), b);
const valid = <T,>(x: unknown, arr: readonly T[]): x is T => (arr as readonly unknown[]).includes(x);

// ---------- v0.1：校验 + 纠正（最小可用） ----------
export function validateAndCoerceV01(input: any): NCDFv01 {
  if (!input || input.version !== "ncdf-0.1" || !Array.isArray(input.fingers)) {
    throw new Error("Invalid NCDF v0.1: wrong version or missing fingers");
  }

  const baseIds = Object.keys(COLORS) as BaseColorId[];

  const fixedFingers: FingerDesignV01[] = (FINGERS as readonly FingerId[]).map((fid) => {
    const f = input.fingers.find((t: any) => t?.id === fid) || {};
    const decorations: DecoItemV01[] = Array.isArray(f.decorations)
      ? f.decorations.map((d: any) => ({
          id: String(d?.id ?? Math.random().toString(36).slice(2, 9)),
          kind: valid<DecoId>(d?.kind, DECOS) ? d.kind : "gem",
          x: clamp(Number(d?.x ?? 50), 0, 100),
          y: clamp(Number(d?.y ?? 40), 0, 100),
          scale: clamp(Number(d?.scale ?? 1), 0.2, 4),
          rot: Number(d?.rot ?? 0),
        }))
      : [];

    return {
      id: fid,
      shape: valid<ShapeId>(f.shape, SHAPES) ? f.shape : "oval",
      baseColor: valid<BaseColorId>(f.baseColor, baseIds) ? f.baseColor : "nude",
      texture: valid<TextureId>(f.texture, TEXTURES) ? f.texture : "matte",
      pattern: valid<PatternId>(f.pattern, PATTERNS) ? f.pattern : "none",
      decorations,
    };
  });

  return {
    version: "ncdf-0.1",
    meta: {
      app: String(input?.meta?.app || "NailCanvas"),
      createdAt: new Date().toISOString(),
      units: "pct",
    },
    fingers: fixedFingers,
  };
}

export function validateV02(n: any): asserts n is NCDFv02 {
  if (n?.version !== "ncdf-0.2") throw new Error("version mismatch");
  if (!Array.isArray(n?.palette) || !Array.isArray(n?.fingers)) {
    throw new Error("bad structure");
  }
}