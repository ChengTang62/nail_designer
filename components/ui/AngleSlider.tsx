'use client';
import React from 'react';
import { clamp } from '@/lib/utils/math';

type Props = {
  value: number;                
  onChange: (deg: number) => void;
  min?: number;                 
  max?: number;                 
  step?: number;                
};

function norm360(deg: number) {
  return ((deg % 360) + 360) % 360;
}

export default function AngleSlider({ value, onChange, min = 0, max = 360, step = 1 }: Props) {
  const v = norm360(value);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const next = Number(e.target.value);
    onChange(norm360(next));
  };

  const handleKeyDown: React.KeyboardEventHandler<HTMLInputElement> = (e) => {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
      onChange(norm360(v - (e.shiftKey ? 10 : 1)));
    } else if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
      onChange(norm360(v + (e.shiftKey ? 10 : 1)));
    } else if (e.key === 'Home') {
      onChange(min);
    } else if (e.key === 'End') {
      onChange(max);
    }
  };

  return (
    <div className="flex items-center gap-2">
      <span className="text-xs w-12 tabular-nums">{Math.round(v)}°</span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={v}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        aria-label="Rotate"
        className="flex-1"
      />
      <button
        type="button"
        onClick={() => onChange(0)}
        className="text-xs border rounded px-2 py-1"
        title="Reset to 0°"
      >
        Reset
      </button>
    </div>
  );
}