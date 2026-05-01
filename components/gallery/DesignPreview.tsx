"use client";
import { nailPath } from "@/lib/nail/shapes";
import { NailDefs } from "@/lib/nail/textures";
import { COLORS } from "@/lib/constants";
import type { NCDF } from "@/lib/ncdf/schema_v01";

export default function Thumb({ data }: { data: NCDF }) {
  const viewW = 600, viewH = 120;
  return (
    <svg viewBox={`0 0 ${viewW} ${viewH}`} style={{ width: "100%", height: 100 }}>
      <NailDefs/>
      {data.fingers.map((f, i) => {
        const w = 70, h = 110;
        const x = 40 + i * 110, y = 5;
        const d = nailPath(f.shape, w, h);
        const patternFill = f.pattern === "none" ? "none" : `url(#${f.pattern})`;
        return (
          <g key={f.id} transform={`translate(${x},${y})`}>
            <path d={d} fill={COLORS[f.baseColor]} stroke="#00000010" strokeWidth={1}/>
            {f.pattern !== "none" && <path d={d} fill={patternFill} />}
            {f.texture === "pearl" && <path d={d} fill="url(#pearlGrad)" />}
          </g>
        );
      })}
    </svg>
  );
}