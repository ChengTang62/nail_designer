'use client';
import React from 'react';

export default function ColorSwatch({
  color,
  label,
  selected = false,
  size = 28,
  onClick,
}: {
  color: string;                
  label?: string;               
  selected?: boolean;
  size?: number;                
  onClick?: () => void;
}) {
  return (
    <button
      type="button"
      aria-label={label || color}
      title={label || color}
      onClick={onClick}
      className={`relative rounded-full border transition-transform active:scale-95 focus:outline-none focus:ring-2 focus:ring-offset-2
        ${selected ? 'ring-2 ring-black/70 ring-offset-2' : ''}`}
      style={{
        width: size,
        height: size,
        background: color,
        boxShadow: 'inset 0 0 0 1px rgba(0,0,0,0.08)',
      }}
    >
      {selected && (
        <svg
          viewBox="0 0 24 24"
          className="absolute inset-0 m-auto"
          width={Math.round(size * 0.6)}
          height={Math.round(size * 0.6)}
          aria-hidden
        >
          <path
            d="M5 13l4 4L19 7"
            fill="none"
            stroke={isLight(color) ? '#111' : '#fff'}
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      )}
    </button>
  );
}

function isLight(hex: string) {
  const m = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex.trim());
  if (!m) return false;
  const r = parseInt(m[1], 16);
  const g = parseInt(m[2], 16);
  const b = parseInt(m[3], 16);
  // 感知亮度
  const L = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return L > 180;
}