"use client";
import { SHAPES, type ShapeId } from "@/lib/constants";

export default function ShapePanel({
  allShapeEquals, setAllShapes,
}: {
  allShapeEquals: (s: ShapeId) => boolean;
  setAllShapes: (s: ShapeId) => void;
}) {
  return (
    <section>
      <h2 className="font-semibold mb-2">Shape</h2>
      <div className="flex gap-2 flex-wrap">
        {SHAPES.map((s) => (
          <button key={s}
            onClick={() => setAllShapes(s)}
            className={`px-3 py-1 rounded-full border ${allShapeEquals(s) ? "bg-black text-white" : "bg-white"}`}>
            {s}
          </button>
        ))}
      </div>
    </section>
  );
}