import React from 'react';
import { Pencil } from 'lucide-react';

export const Header: React.FC = () => {
  return (
    <header className="flex flex-col items-center gap-2 mb-4">
      <div className="flex items-center gap-3">
        <div className="bg-kid-yellow p-3 rounded-2xl chunky-shadow rotate-[-6deg]">
          <Pencil size={32} className="text-slate-800" />
        </div>
        <h1 className="text-4xl font-black text-slate-800 tracking-tight drop-shadow-sm">
          Sketch<span className="text-kid-pink">2</span>Color
        </h1>
      </div>
      <p className="text-slate-500 font-medium text-lg">
        Magic Coloring Page Maker
      </p>
    </header>
  );
};