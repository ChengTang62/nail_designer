"use client";
import { DECOS, type DecoId } from "@/lib/constants";

export default function DecorationPanel({ onAdd }:{ onAdd:(k:DecoId)=>void }) {
  return (
    <section>
      <h2 className="font-semibold mb-2">Decoration</h2>
      <div className="flex gap-2 flex-wrap">
        {DECOS.map((k) => (
          <button key={k} onClick={() => onAdd(k)} className="px-3 py-1 rounded-full border bg-white hover:shadow">
            + {k}
          </button>
        ))}
      </div>
    </section>
  );
}