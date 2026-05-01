import type { ShapeId } from "../ncdf/schema";

export function nailPath(shape: ShapeId, w: number, h: number): string {
  const top = 0;
  const bottom = h;
  const mid = h * 0.55;
  const halfW = w / 2;

  const topW = shape === "oval" ? halfW * 0.7 : halfW * 0.9;
  const shoulderW = shape === "oval" ? halfW * 0.9 : halfW * 0.95;
  const r = shape === "oval" ? 16 : 8;

  return [
    `M ${-topW} ${top}`,
    `Q 0 ${top - 18} ${topW} ${top}`,
    `C ${shoulderW} ${mid} ${shoulderW} ${bottom - r} ${halfW - r} ${bottom - r}`,
    `Q ${halfW} ${bottom - r} ${halfW} ${bottom}`,
    `L ${-halfW} ${bottom}`,
    `Q ${-halfW} ${bottom - r} ${-halfW + r} ${bottom - r}`,
    `C ${-shoulderW} ${bottom - r} ${-shoulderW} ${mid} ${-topW} ${top}`,
    "Z",
  ].join(" ");
}

export function nailClipPath(shape: ShapeId, w: number, h: number): string {
  return nailPath(shape, w, h);
}