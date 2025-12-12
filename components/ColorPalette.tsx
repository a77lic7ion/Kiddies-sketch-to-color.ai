import React from 'react';
import { DEFAULT_PALETTE } from '../types';

interface ColorPaletteProps {
  selectedColor: string;
  onSelectColor: (color: string) => void;
}

export const ColorPalette: React.FC<ColorPaletteProps> = ({ selectedColor, onSelectColor }) => {
  return (
    <div className="flex flex-wrap justify-center gap-4 bg-white p-4 rounded-3xl border-4 border-slate-200 w-full max-w-[550px]">
      {DEFAULT_PALETTE.map((color) => (
        <button
          key={color}
          onClick={() => onSelectColor(color)}
          className={`
            w-12 h-12 rounded-full shadow-sm transition-transform hover:scale-110 active:scale-95
            ${selectedColor === color ? 'ring-4 ring-slate-800 scale-110' : 'ring-2 ring-slate-100'}
          `}
          style={{ backgroundColor: color }}
          aria-label={`Select color ${color}`}
        />
      ))}
    </div>
  );
};