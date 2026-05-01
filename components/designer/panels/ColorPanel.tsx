"use client";
import { COLORS, type BaseColorId } from "@/lib/constants";
import ColorSwatch from "@/components/ui/ColorSwatch";

export default function ColorPanel({
  current, onPick,
}: {
  current: BaseColorId;
  onPick: (c: BaseColorId) => void;
}) {
  return (
    <section>
      <h2 className="font-semibold mb-2">Base Color</h2>
      <div className="flex gap-2 flex-wrap items-center">
        {(Object.keys(COLORS) as BaseColorId[]).map((c) => (
          <ColorSwatch
            key={c}
            color={COLORS[c]}
            label={c}
            selected={current === c}
            onClick={() => onPick(c)}
          />
        ))}
      </div>
    </section>
  );
}