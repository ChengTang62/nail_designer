"use client";
import { PRESETS } from "@/lib/gallery/presets";
import PresetCard from "@/components/gallery/PresetCard";

export default function GalleryPage(){
  return (
    <div className="max-w-6xl mx-auto p-6">
      <h1 className="text-2xl font-semibold mb-4">Design Gallery</h1>
      <p className="text-sm text-neutral-600 mb-6">
        Pick a design to start editing in the simulator. Each card is a .ncdf.json you can also download.
      </p>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {PRESETS.map(p => (
          <PresetCard key={p.id} id={p.id} title={p.title} file={p.file}/>
        ))}
      </div>
    </div>
  );
}