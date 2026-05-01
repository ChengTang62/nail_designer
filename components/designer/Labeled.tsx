export default function Labeled({ label, children }:{label:string; children:React.ReactNode}) {
  return (
    <label className="flex items-center justify-between gap-2 text-sm">
      <span className="w-16 text-neutral-600">{label}</span>
      <div className="flex-1 flex items-center gap-2">{children}</div>
    </label>
  );
}