"use client";
import { useEffect, useState } from "react";
import Thumb from "./DesignPreview";
import type { NCDF } from "@/lib/ncdf/schema_v01";
import { validateAndCoerceV01 } from "@/lib/ncdf/validators";
import Link from "next/link";

export default function PresetCard({ title, file, id }:{
  title: string; file: string; id: string;
}) {
  const [data, setData] = useState<NCDF|null>(null);
  useEffect(()=>{
    fetch(file).then(r=>r.json())
      .then(j=>setData(validateAndCoerceV01(j)))
      .catch(()=>setData(null));
  }, [file]);

  return (
    <div className="rounded-2xl border bg-white p-3 shadow-sm hover:shadow transition">
      <div className="text-sm font-medium mb-2">{title}</div>
      <div className="bg-neutral-50 rounded-xl overflow-hidden border mb-3">
        {data ? <Thumb data={data}/> : <div className="p-10 text-xs text-neutral-500">Loading…</div>}
      </div>
      <div className="flex gap-2">
        <Link href={`/designer?preset=${id}`} className="px-3 py-1.5 rounded-lg border bg-white hover:shadow text-sm">
          Use this
        </Link>
        <a href={file} download className="px-3 py-1.5 rounded-lg border text-sm">Download</a>
      </div>
    </div>
  );
}