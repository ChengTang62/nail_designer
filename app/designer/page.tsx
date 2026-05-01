"use client";
import type { NCDF, FingerDesign, DecoItem } from "@/lib/ncdf/schema_v01";
import {
  FINGERS, SHAPES, TEXTURES, PATTERNS, DECOS, COLORS,
  type BaseColorId, type ShapeId, type DecoId
} from "@/lib/constants";
import { uid } from "@/lib/utils/uid";
import { clamp } from "@/lib/utils/math";
import React, { useEffect, useMemo, useRef, useState } from "react";
import { NailDefs } from "@/lib/nail/textures";
import FingerSVG from "@/components/designer/FingerSVG";
import { useSearchParams } from "next/navigation";
import { validateAndCoerceV01 } from "@/lib/ncdf/validators";
import ColorSwatch from "@/components/ui/ColorSwatch";
import AngleSlider from "@/components/ui/AngleSlider";
import ShapePanel from "@/components/designer/panels/ShapePanel";
import ColorPanel from "@/components/designer/panels/ColorPanel";
import TexturePatternPanel from "@/components/designer/panels/TexturePatternPanel";
import DecorationPanel from "@/components/designer/panels/DecorationPanel";


// --------------------- Component ---------------------
export default function NailCanvasMinimum() {
  // Global selection state
  const [fingerIdx, setFingerIdx] = useState<number>(1); // index finger by default

  // The core NCDF state (kept in React state; export/import serializes it)
  const [design, setDesign] = useState<NCDF>(() => ({
    version: "ncdf-0.1",
    meta: { app: "NailCanvas", createdAt: new Date().toISOString(), units: "pct" },
    fingers: FINGERS.map<FingerDesign>((f) => ({
      id: f,
      shape: "oval",
      baseColor: "nude",
      texture: "matte",
      pattern: "none",
      decorations: [],
    })),
  }));

  const current = design.fingers[fingerIdx];
  const params = useSearchParams();
  const presetId = params.get("preset");
  const loadedFromPresetRef = useRef(false);

  useEffect(() => {
    if (!presetId || loadedFromPresetRef.current) return;
    fetch(`/presets/${presetId}.ncdf.json`)
      .then(r => r.json())
      .then(j => {
        setDesign(validateAndCoerceV01(j));
        loadedFromPresetRef.current = true;
      })
      .catch(err => {
        console.error(err);
        alert("Failed to load preset. Starting with blank.");
      });
  }, [presetId]);

  const setAllShapes = (shape: ShapeId) => {
    setDesign(prev => ({
      ...prev,
      fingers: prev.fingers.map(f => ({ ...f, shape }))
    }));
  };

  const allShapeEquals = (s: ShapeId) => design.fingers.every(f => f.shape === s);
  // --------------------- Actions ---------------------
  const updateCurrent = (patch: Partial<FingerDesign>) => {
    setDesign((prev) => {
      const next = { ...prev };
      const arr = [...next.fingers];
      arr[fingerIdx] = { ...arr[fingerIdx], ...patch };
      next.fingers = arr;
      return next;
    });
  };

  const addDeco = (kind: DecoId) => {
    const item: DecoItem = { id: uid(), kind, x: 50, y: 40, scale: 1, rot: 0 };
    updateCurrent({ decorations: [...current.decorations, item] });
  };

  const removeDeco = (id: string) => {
    updateCurrent({ decorations: current.decorations.filter((d) => d.id !== id) });
  };
    
  const rotateSelectedBy = (deg: number) => {
    if (!selectedDecoId) return;
    setDesign(prev => {
      const next = { ...prev };
      const arr = [...next.fingers];
      const nf = { ...arr[fingerIdx] };
      nf.decorations = nf.decorations.map(d =>
        d.id === selectedDecoId ? { ...d, rot: (d.rot + deg) % 360 } : d
      );
      arr[fingerIdx] = nf;
      next.fingers = arr;
      return next;
    });
  };
  // --------------------- Import / Export ---------------------
  const exportJSON = () => {
    const blob = new Blob([JSON.stringify(design, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `nailcanvas-design-${Date.now()}.ncdf.json`;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  const importJSON = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const data = JSON.parse(String(reader.result));
        if (data?.version !== "ncdf-0.1" || !Array.isArray(data?.fingers)) throw new Error("Invalid NCDF");
        const valid = (x: unknown, arr: ReadonlyArray<unknown>) =>
          arr.includes(x as any);
        const fixedFingers: FingerDesign[] = FINGERS.map((fid) => {
          const f = data.fingers.find((t: any) => t.id === fid) || {};
          return {
            id: fid,
            shape: valid(f.shape, SHAPES) ? f.shape : "oval",
            baseColor: valid(f.baseColor, Object.keys(COLORS)) ? f.baseColor : "nude",
            texture: valid(f.texture, TEXTURES) ? f.texture : "matte",
            pattern: valid(f.pattern, PATTERNS) ? f.pattern : "none",
            decorations: Array.isArray(f.decorations)
              ? f.decorations.map((d: any) => ({
                  id: String(d.id || uid()),
                  kind: valid(d.kind, DECOS) ? d.kind : "gem",
                  x: clamp(Number(d.x ?? 50), 0, 100),
                  y: clamp(Number(d.y ?? 40), 0, 100),
                  scale: clamp(Number(d.scale ?? 1), 0.2, 4),
                  rot: Number(d.rot ?? 0),
                }))
              : [],
          };
        });
        setDesign({ version: "ncdf-0.1", meta: { app: "NailCanvas", createdAt: new Date().toISOString(), units: "pct" }, fingers: fixedFingers });
      } catch (e) {
        alert("Failed to import NCDF file. " + (e as Error).message);
      }
    };
    reader.readAsText(file);
  };

  // --------------------- Drawing helpers ---------------------
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [selectedDecoId, setSelectedDecoId] = useState<string | null>(null);
  const dragRef = useRef<{ id: string; sx: number; sy: number } | null>(null);

  const onPointerDown = (e: React.PointerEvent, id: string) => {
    setSelectedDecoId(id);
    const svg = svgRef.current!;
    const pt = svg.createSVGPoint();
    pt.x = e.clientX; pt.y = e.clientY;
    const ctm = svg.getScreenCTM();
    if (!ctm) return;
    const p = pt.matrixTransform(ctm.inverse());
    dragRef.current = { id, sx: p.x, sy: p.y };
    (e.currentTarget as Element).setPointerCapture(e.pointerId);
  };

  const onPointerMove = (e: React.PointerEvent) => {
    if (!dragRef.current) return;
    const svg = svgRef.current!;
    const pt = svg.createSVGPoint();
    pt.x = e.clientX; pt.y = e.clientY;
    const ctm = svg.getScreenCTM();
    if (!ctm) return;
    const p = pt.matrixTransform(ctm.inverse());
    const dx = p.x - dragRef.current.sx;
    const dy = p.y - dragRef.current.sy;
    dragRef.current.sx = p.x; dragRef.current.sy = p.y;

    // Convert dx/dy (in SVG viewbox px) to local nail pct (approx by using nail size constants)
    setDesign((prev) => {
      const next = { ...prev };
      const arr = [...next.fingers];
      const nf = { ...arr[fingerIdx] };
      const w = 120; const h = 220; // nail size used below
      nf.decorations = nf.decorations.map((d) =>
        d.id === dragRef.current!.id
          ? { ...d, x: clamp(d.x + (dx / w) * 100, 0, 100), y: clamp(d.y + (dy / h) * 100, 0, 100) }
          : d
      );
      arr[fingerIdx] = nf;
      next.fingers = arr;
      return next;
    });
  };

  const onPointerUp = (e: React.PointerEvent) => {
    dragRef.current = null;
  };

useEffect(() => {
  const onKey = (e: KeyboardEvent) => {
    if (e.key === "Delete" && selectedDecoId) removeDeco(selectedDecoId);
    if (selectedDecoId) {
      if (e.key === "[") rotateSelectedBy(e.shiftKey ? -1 : -5);
      if (e.key === "]") rotateSelectedBy(e.shiftKey ?  1 :  5);
      if (e.key === "ArrowLeft")  rotateSelectedBy(e.shiftKey ? -1 : -5);
      if (e.key === "ArrowRight") rotateSelectedBy(e.shiftKey ?  1 :  5);
    }
   };
  window.addEventListener("keydown", onKey);
  return () => window.removeEventListener("keydown", onKey);
}, [selectedDecoId]);

  // Render
  const viewW = 980; const viewH = 320;
  const fingerX = (i: number) => 100 + i * 170;

  return (
    <div className="min-h-screen w-full bg-neutral-50 text-neutral-800 selection:bg-black selection:text-white">
      <div className="max-w-6xl mx-auto p-4 md:p-6 grid grid-cols-1 md:grid-cols-[280px_1fr_280px] gap-4">
        {/* Left controls */}
        <aside className="bg-white rounded-2xl shadow p-4 space-y-4">
          <ShapePanel allShapeEquals={allShapeEquals} setAllShapes={setAllShapes} />
          <ColorPanel current={current.baseColor} onPick={(c)=>updateCurrent({ baseColor: c })} />
          <TexturePatternPanel
            currentTexture={current.texture}
            currentPattern={current.pattern}
            onTexture={(t)=>updateCurrent({ texture: t })}
            onPattern={(p)=>updateCurrent({ pattern: p as any })}
          />
          <DecorationPanel onAdd={addDeco} />
        </aside>
        {/* Canvas */}
        <main className="bg-white rounded-2xl shadow p-2 md:p-4">
            <svg
              ref={svgRef}
              viewBox={`0 0 ${viewW} ${viewH}`}
              className="w-full h-[320px] touch-none select-none"
              onPointerMove={onPointerMove}
              onPointerUp={onPointerUp}
              onWheel={(e) => {
                if (!selectedDecoId) return;
                e.preventDefault();
                const step = e.shiftKey ? 1 : 5;                
                const dir = e.deltaY > 0 ? step : -step;
                rotateSelectedBy(dir);
              }}
            >
            <NailDefs />
            {design.fingers.map((f, i) => (
              <FingerSVG
                key={f.id}
                finger={f}
                index={i}
                selected={i === fingerIdx}                
                selectedDecoId={selectedDecoId}
                onSelect={(fi) => {                        
                  setFingerIdx(fi);
                  setSelectedDecoId(null);                
                }}
                onDecoPointerDown={(e, id, fi) => {       
                  e.stopPropagation();
                  setFingerIdx(fi);
                  onPointerDown(e, id);
                }}
              />
            ))}
          </svg>
        </main>

        {/* Right panel */}
        <aside className="bg-white rounded-2xl shadow p-4 space-y-3">
          <section>
            <div className="text-xs uppercase tracking-wide text-neutral-500 mb-1">Active finger</div>
            <div className="flex items-center justify-between">
              <div className="inline-flex items-center gap-2 px-2 py-1 rounded-lg border">
                <span className="h-2 w-2 rounded-full bg-neutral-900" />
                <span className="text-sm font-medium">{design.fingers[fingerIdx].id}</span>
              </div>
              <div className="text-xs text-neutral-500">点击任意指甲进行切换</div>
            </div>
          </section>
          <section className="space-y-2">
            <h2 className="font-semibold">Selected decoration</h2>
            {selectedDecoId ? (
              <div className="space-y-2">
                <AngleSlider
                  value={design.fingers[fingerIdx].decorations.find(d => d.id === selectedDecoId)!.rot}
                  onChange={(deg) => {
                    const cur = design.fingers[fingerIdx];
                    const next = cur.decorations.map(d =>
                      d.id === selectedDecoId ? { ...d, rot: deg } : d
                    );
                    updateCurrent({ decorations: next });
                  }}
                />
                <div className="text-xs text-neutral-500">
                  提示：←/→ 调整 1°，Shift+←/→ 调整 10°。
                </div>
                <div className="pt-1">
                  <button
                    className="px-3 py-1 rounded-lg border bg-white hover:shadow"
                    onClick={() => {
                      removeDeco(selectedDecoId);
                      setSelectedDecoId(null);
                    }}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ) : (
              <div className="text-xs text-neutral-500">点击画布上的图标即可选择并拖拽；右侧仅可调角度。</div>
            )}
          </section>
          <section className="border-t pt-3 space-y-2">
            <h2 className="font-semibold">Import / Export</h2>
            <div className="flex gap-2">
              <button className="px-3 py-2 rounded-xl border bg-white hover:shadow" onClick={exportJSON}>
                Export .ncdf.json
              </button>
              <label className="px-3 py-2 rounded-xl border bg-white hover:shadow cursor-pointer">
                Import
                <input
                  type="file"
                  accept="application/json,.json"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) importJSON(f);
                  }}
                />
              </label>
            </div>
          </section>

          <section className="border-t pt-3 text-xs text-neutral-500 leading-relaxed">
            <p>
              NCDF v0.1 uses normalized 0–100 coordinates per nail.
              {"\n"}Decoration size is relative (scale=1 ≈ 18px font-size base).
            </p>
          </section>
        </aside>
      </div>
    </div>
  );
}
