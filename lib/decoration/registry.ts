import type { JSX } from "react";
import type { Decoration as DecoV2 } from "@/lib/ncdf/schema"; // v0.2 结构（有 type）

export type DecoV1 = {
  id: string;
  kind: "gem" | "flower";
  x: number; y: number; scale: number; rot: number;
  z?: number; color?: string;
};

export type DecoAny = DecoV1 | DecoV2;

export type DecoImpl = {
  render: (d: DecoAny) => JSX.Element | null;
  hitTest?: (d: DecoAny, px: number, py: number) => boolean;
  bounds?: (d: DecoAny) => { x: number; y: number; w: number; h: number };
};

const REGISTRY = new Map<string, DecoImpl>();

export function registerDeco(type: string, impl: DecoImpl) {
  REGISTRY.set(type, impl);
}
export function getDeco(type: string) {
  return REGISTRY.get(type);
}
export function listDecoKinds(): string[] {
  return Array.from(REGISTRY.keys());
}
export function resetDecoRegistry() {
  REGISTRY.clear();
}