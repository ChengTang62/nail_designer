"use client";
import Labeled from "./Labeled";
import { clamp } from "@/lib/utils/math";
import type { DecoItem } from "@/lib/ncdf/schema_v01";

export default function DecoInspector({
  deco, onChange, onRemove,
}: {
  deco: DecoItem;
  onChange: (patch: Partial<DecoItem>) => void;
  onRemove: () => void;
}) {
  return (
    <div className="space-y-2">
      <Labeled label="X">
        <input className="flex-1 px-2 py-1 border rounded-lg" value={deco.x}
          onChange={(e) => onChange({ x: clamp(parseFloat(e.target.value)||0, 0, 100) })}/>
      </Labeled>
      <Labeled label="Y">
        <input className="flex-1 px-2 py-1 border rounded-lg" value={deco.y}
          onChange={(e) => onChange({ y: clamp(parseFloat(e.target.value)||0, 0, 100) })}/>
      </Labeled>
      <Labeled label="Scale">
        <input className="flex-1 px-2 py-1 border rounded-lg" value={deco.scale}
          onChange={(e) => onChange({ scale: clamp(parseFloat(e.target.value)||1, 0.2, 4) })}/>
      </Labeled>
      <Labeled label="Rotate">
        <input className="flex-1 px-2 py-1 border rounded-lg" value={deco.rot}
          onChange={(e) => onChange({ rot: parseFloat(e.target.value)||0 })}/>
      </Labeled>
      <div className="pt-1">
        <button className="px-3 py-1 rounded-lg border bg-white hover:shadow" onClick={onRemove}>Delete</button>
      </div>
    </div>
  );
}