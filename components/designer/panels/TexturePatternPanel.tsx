"use client";
import { TEXTURES, PATTERNS, type TextureId } from "@/lib/constants";

export default function TexturePatternPanel({
  currentTexture, currentPattern, onTexture, onPattern,
}: {
  currentTexture: TextureId;
  currentPattern: string;
  onTexture: (t: TextureId) => void;
  onPattern: (p: string) => void;
}) {
  return (
    <>
      <section>
        <h2 className="font-semibold mb-2">Texture</h2>
        <div className="flex gap-2 flex-wrap">
          {TEXTURES.map((t) => (
            <button key={t}
              onClick={() => onTexture(t)}
              className={`px-3 py-1 rounded-full border ${currentTexture === t ? "bg-black text-white" : "bg-white"}`}>
              {t}
            </button>
          ))}
        </div>
      </section>
      <section>
        <h2 className="font-semibold mb-2">Pattern</h2>
        <div className="flex gap-2 flex-wrap">
          {["none","dots","stripes"].map((p) => (
            <button key={p}
              onClick={() => onPattern(p)}
              className={`px-3 py-1 rounded-full border ${currentPattern === p ? "bg-black text-white" : "bg-white"}`}>
              {p}
            </button>
          ))}
        </div>
      </section>
    </>
  );
}