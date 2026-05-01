import type {
  BaseColorId, ShapeId, TextureId, PatternId, DecoId, FingerId
} from "@/lib/constants";

export type DecoItem = {
  id: string;
  kind: DecoId;
  x: number; y: number;
  scale: number; rot: number;
};

export type FingerDesign = {
  id: FingerId;
  shape: ShapeId;
  baseColor: BaseColorId;
  texture: TextureId;
  pattern: PatternId;
  decorations: DecoItem[];
};

export type NCDF = {
  version: "ncdf-0.1";
  meta: { app: string; createdAt: string; units: "pct" };
  fingers: FingerDesign[];
};