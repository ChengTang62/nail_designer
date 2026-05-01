export function NailDefs() {
  return (
    <defs>
      {/* dots pattern */}
      <pattern id="dots" patternUnits="userSpaceOnUse" width="18" height="18">
        <rect width="18" height="18" fill="transparent" />
        <circle cx="5" cy="5" r="1.2" fill="#ffffff" opacity="0.7" />
        <circle cx="14" cy="9" r="0.9" fill="#ffffff" opacity="0.55" />
        <circle cx="9" cy="14" r="1.1" fill="#ffffff" opacity="0.65" />
      </pattern>

      {/* stripes pattern */}
      <pattern id="stripes" patternUnits="userSpaceOnUse" width="10" height="10" patternTransform="rotate(35)">
        <rect width="10" height="10" fill="transparent" />
        <rect x="0" y="0" width="5" height="10" fill="#ffffff" opacity="0.25" />
      </pattern>

      {/* pearl texture */}
      <radialGradient id="pearlGrad" cx="50%" cy="20%" r="70%">
        <stop offset="0%"   stopColor="#ffffff" stopOpacity="0.35" />
        <stop offset="60%"  stopColor="#ffffff" stopOpacity="0.12" />
        <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
      </radialGradient>
    </defs>
  );
}