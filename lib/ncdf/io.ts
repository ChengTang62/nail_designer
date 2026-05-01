import type { NCDF } from "./schema_v01";
import { validateAndCoerceV01 } from "./validators";

export function downloadNCDF(design: NCDF) {
  const blob = new Blob([JSON.stringify(design, null, 2)], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `nailcanvas-design-${Date.now()}.ncdf.json`;
  a.click();
  URL.revokeObjectURL(a.href);
}

export async function loadNCDFFile(file: File): Promise<NCDF> {
  const text = await file.text();
  const json = JSON.parse(text);
  return validateAndCoerceV01(json);
}

export async function loadPreset(id: string): Promise<NCDF> {
  const res = await fetch(`/presets/${id}.ncdf.json`);
  const json = await res.json();
  return validateAndCoerceV01(json);
}