// store/design.ts
"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type {
  NCDFv02,
  FingerId,
  FingerDesign,
  GraphicLayer,
  Decoration,
} from "../lib/ncdf/schema";

const FINGERS: FingerId[] = ["thumb", "index", "middle", "ring", "pinky"];

/** 初始 NCDF（可按需改调色盘/默认形状等） */
function makeInitialDesign(): NCDFv02 {
  const fingers: FingerDesign[] = FINGERS.map((id) => ({
    id,
    shape: { id: "oval" },
    texture: { id: "matte" },
    base: { color: "c1" },
    graphics: [],
    decorations: [],
  }));
  return {
    version: "ncdf-0.2",
    meta: { app: "NailCanvas", createdAt: new Date().toISOString(), units: "pct" },
    palette: [
      { id: "c1", hex: "#EBD9E2", name: "Nude Blush" },
      { id: "c2", hex: "#6F58FF", name: "Lilac Pop" },
      { id: "c3", hex: "#111111", name: "Deep" }
    ],
    fingers,
  };
}

type Selection =
  | { kind: "graphic"; index: number }
  | { kind: "deco"; id: string }
  | { kind: null };

type StoreState = {
  /** 单一真相：完整 NCDF 文档 */
  design: NCDFv02;

  /** 当前编辑的手指 */
  currentFinger: FingerId;

  /** 当前选择（属性面板/删除/置顶用） */
  selection: Selection;

  // 选择与手指
  setFinger: (id: FingerId) => void;
  setSelection: (sel: Selection) => void;

  // 指甲属性
  setBaseColor: (paletteId: string) => void;
  setShape: (shapeId: FingerDesign["shape"]["id"]) => void;
  setTexture: (textureId: FingerDesign["texture"]["id"]) => void;

  // 贴纸（graphics）
  addGraphic: (g: GraphicLayer) => number;                          // 返回索引
  updateGraphic: (index: number, patch: Partial<GraphicLayer>) => void;
  removeGraphic: (index: number) => void;

  // 装饰（decorations）
  addDeco: (d: Decoration) => string;                               // 返回 id
  updateDeco: (id: string, patch: Partial<Decoration>) => void;
  removeDeco: (id: string) => void;

  // 层级
  bringToFront: () => void;
  sendToBack: () => void;

  // 导入/重置
  replaceDesign: (next: NCDFv02) => void;
  reset: () => void;
};

export const useDesignStore = create<StoreState>()(
  persist(
    (set, get) => ({
      design: makeInitialDesign(),
      currentFinger: "index",
      selection: { kind: null },

      // —— 选择 & 手指 ——
      setFinger: (id) => set({ currentFinger: id, selection: { kind: null } }),
      setSelection: (sel) => set({ selection: sel }),

      // —— 指甲属性 ——
      setBaseColor: (paletteId) =>
        set(({ design, currentFinger }) => ({
          design: {
            ...design,
            fingers: design.fingers.map((f) =>
              f.id === currentFinger ? { ...f, base: { color: paletteId } } : f
            ),
          },
        })),

      setShape: (shapeId) =>
        set(({ design, currentFinger }) => ({
          design: {
            ...design,
            fingers: design.fingers.map((f) =>
              f.id === currentFinger ? { ...f, shape: { ...f.shape, id: shapeId } } : f
            ),
          },
        })),

      setTexture: (textureId) =>
        set(({ design, currentFinger }) => ({
          design: {
            ...design,
            fingers: design.fingers.map((f) =>
              f.id === currentFinger ? { ...f, texture: { id: textureId } } : f
            ),
          },
        })),

      // —— 贴纸（graphics） ——
      addGraphic: (g) => {
        set(({ design, currentFinger }) => {
          const f = design.fingers.find((ff) => ff.id === currentFinger)!;
          const maxZ = f.graphics.reduce((m, it) => Math.max(m, it.z ?? 0), 0);
          const withZ = { ...g, z: g.z ?? maxZ + 1 } as GraphicLayer;
          const fingers = design.fingers.map((ff) =>
            ff.id === currentFinger ? { ...ff, graphics: [...ff.graphics, withZ] } : ff
          );
          return { design: { ...design, fingers } };
        });
        const idx =
          get().design.fingers.find((f) => f.id === get().currentFinger)!.graphics.length - 1;
        return idx;
      },

      updateGraphic: (index, patch) =>
        set(({ design, currentFinger }) => ({
          design: {
            ...design,
            fingers: design.fingers.map((f) => {
              if (f.id !== currentFinger) return f;
              const arr = f.graphics.slice();
              arr[index] = { ...arr[index], ...patch } as GraphicLayer;
              return { ...f, graphics: arr };
            }),
          },
        })),

      removeGraphic: (index) =>
        set(({ design, currentFinger, selection }) => {
          const fingers = design.fingers.map((f) => {
            if (f.id !== currentFinger) return f;
            const arr = f.graphics.slice();
            arr.splice(index, 1);
            return { ...f, graphics: arr };
          });
          const nextSel = selection.kind === "graphic" ? { kind: null } : selection;
          return { design: { ...design, fingers }, selection: nextSel as Selection };
        }),

      // —— 装饰（decorations） ——
      addDeco: (d) => {
        set(({ design, currentFinger }) => {
          const f = design.fingers.find((ff) => ff.id === currentFinger)!;
          const maxZ = f.decorations.reduce((m, it) => Math.max(m, it.z ?? 0), 0);
          const deco = { ...d, z: d.z ?? maxZ + 1 };
          const fingers = design.fingers.map((ff) =>
            ff.id === currentFinger
              ? { ...ff, decorations: [...ff.decorations, deco] }
              : ff
          );
          return { design: { ...design, fingers } };
        });
        return d.id;
      },

      updateDeco: (id, patch) =>
        set(({ design, currentFinger }) => ({
          design: {
            ...design,
            fingers: design.fingers.map((f) => {
              if (f.id !== currentFinger) return f;
              return {
                ...f,
                decorations: f.decorations.map((x) => (x.id === id ? { ...x, ...patch } : x)),
              };
            }),
          },
        })),

      removeDeco: (id) =>
        set(({ design, currentFinger, selection }) => {
          const fingers = design.fingers.map((f) =>
            f.id === currentFinger
              ? { ...f, decorations: f.decorations.filter((x) => x.id !== id) }
              : f
          );
          const nextSel =
            selection.kind === "deco" && (selection as any).id === id
              ? { kind: null }
              : selection;
          return { design: { ...design, fingers }, selection: nextSel as Selection };
        }),

      // —— 层级 ——
      bringToFront: () => {
        const { currentFinger, selection, design } = get();
        const f = design.fingers.find((ff) => ff.id === currentFinger)!;
        if (selection.kind === "graphic") {
          const maxZ = f.graphics.reduce((m, it) => Math.max(m, it.z ?? 0), 0);
          get().updateGraphic(selection.index, { z: maxZ + 1 });
        } else if (selection.kind === "deco") {
          const maxZ = f.decorations.reduce((m, it) => Math.max(m, it.z ?? 0), 0);
          get().updateDeco(selection.id, { z: maxZ + 1 });
        }
      },

      sendToBack: () => {
        const { currentFinger, selection, design } = get();
        const f = design.fingers.find((ff) => ff.id === currentFinger)!;
        const minZ = (arr: { z?: number }[]) =>
          arr.reduce((m, it) => Math.min(m, it.z ?? 0), 0);
        if (selection.kind === "graphic") {
          get().updateGraphic(selection.index, { z: minZ(f.graphics) - 1 });
        } else if (selection.kind === "deco") {
          get().updateDeco(selection.id, { z: minZ(f.decorations) - 1 });
        }
      },

      // —— 导入/重置 ——
      replaceDesign: (next) => set({ design: next, selection: { kind: null } }),
      reset: () => set({ design: makeInitialDesign(), currentFinger: "index", selection: { kind: null } }),
    }),
    { name: "nailcanvas-design" } // 本地持久化，刷新不丢
  )
);