"use client";
import { nailPath } from "@/lib/nail/shapes";
import { COLORS } from "@/lib/constants";
import type { FingerDesign } from "@/lib/ncdf/schema_v01";
import type { PointerEvent as ReactPointerEvent } from "react";

export default function FingerSVG({
  finger, index, selected, selectedDecoId,
  onSelect,
  onDecoPointerDown,
}: {
  finger: FingerDesign;
  index: number;
  selected: boolean;
  selectedDecoId: string | null;
  onSelect: (fingerIndex: number) => void;
  onDecoPointerDown: (
    e: ReactPointerEvent<Element>,
    decoId: string,
    fingerIndex: number
  ) => void;
}) {
  const x = 90 + index * 170, y = 40, w = 120, h = 220;
  const pathD = nailPath(finger.shape, w, h);
  const patternFill = finger.pattern === "none" ? "none" : `url(#${finger.pattern})`;

  return (
    <g transform={`translate(${x}, ${y})`}>
      <path
        d={pathD}
        fill={COLORS[finger.baseColor]}
        stroke={selected ? "#111" : "#1111"}
        strokeWidth={selected ? 2 : 1}
        style={{ cursor: "pointer" }}
        pointerEvents="visiblePainted"
        onPointerDown={(e) => {
          e.stopPropagation();
          onSelect(index);
        }}
        onClick={(e) => {
          e.stopPropagation();
          onSelect(index);
        }}
      />
      <path
        d={pathD}
        fill="transparent"
        stroke="transparent"
        strokeWidth={24}
        pointerEvents="stroke"
        onPointerDown={(e) => { e.stopPropagation(); onSelect(index); }}
      />

      {finger.pattern !== "none" && (
        <path d={pathD} fill={patternFill} pointerEvents="none" />
      )}
      {finger.texture === "pearl" && (
        <path d={pathD} fill="url(#pearlGrad)" pointerEvents="none" />
      )}

      {finger.decorations.map(d => {
        const px = (d.x/100)*120 - 60;
        const py = (d.y/100)*220;
        const icon = d.kind === "gem" ? "💎" : "✿";
        return (
          <g key={d.id} transform={`translate(${px}, ${py}) rotate(${d.rot})`}>
            <text
              x={0}
              y={0}
              textAnchor="middle"
              dominantBaseline="central"
              fontSize={18}
              style={{ cursor: "grab" }}
              onPointerDown={(e) => {
                e.stopPropagation();
                onDecoPointerDown(e, d.id, index);
              }}
              fill={selectedDecoId === d.id ? "#111" : undefined}
            >
              {icon}
            </text>
          </g>
        );
      })}

      <text x={0} y={h+18} textAnchor="middle" className="fill-neutral-500" fontSize={12} pointerEvents="none">
        {finger.id}
      </text>
    </g>
  );
}