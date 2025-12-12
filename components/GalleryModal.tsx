import React from 'react';
import { SavedDrawing } from '../types';
import { X, Clock, Trash2 } from 'lucide-react';
import { Button } from './Button';

interface GalleryModalProps {
  isOpen: boolean;
  onClose: () => void;
  savedDrawings: SavedDrawing[];
  onLoad: (drawing: SavedDrawing) => void;
  onDelete: (id: string) => void;
}

export const GalleryModal: React.FC<GalleryModalProps> = ({ 
  isOpen, 
  onClose, 
  savedDrawings, 
  onLoad,
  onDelete 
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fade-in">
      <div className="bg-white rounded-3xl w-full max-w-4xl max-h-[80vh] flex flex-col chunky-shadow border-4 border-slate-800">
        
        <div className="flex justify-between items-center p-6 border-b-2 border-slate-100">
          <h2 className="text-3xl font-black text-slate-800">My Gallery</h2>
          <button 
            onClick={onClose}
            className="p-2 hover:bg-slate-100 rounded-full transition-colors"
          >
            <X size={32} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
          {savedDrawings.length === 0 ? (
            <div className="col-span-full flex flex-col items-center justify-center py-12 text-slate-400">
              <Clock size={48} className="mb-4" />
              <p className="text-xl font-bold">No saved drawings yet!</p>
            </div>
          ) : (
            savedDrawings.map((drawing) => (
              <div key={drawing.id} className="bg-slate-50 rounded-2xl p-4 border-2 border-slate-200 flex flex-col gap-3 group">
                <div 
                  className="bg-white rounded-xl aspect-square w-full overflow-hidden border border-slate-200 cursor-pointer hover:scale-105 transition-transform"
                  onClick={() => onLoad(drawing)}
                  dangerouslySetInnerHTML={{ __html: drawing.svgContent }}
                  style={{ pointerEvents: 'none' }} // Preview only
                />
                
                <div className="flex justify-between items-center">
                   <div className="flex-1 min-w-0">
                      <p className="font-bold text-slate-800 truncate">
                        {drawing.prompt || "Untitled Masterpiece"}
                      </p>
                      <p className="text-sm text-slate-400">
                        {new Date(drawing.date).toLocaleDateString()}
                      </p>
                   </div>
                   <button 
                    onClick={() => onDelete(drawing.id)}
                    className="p-2 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg"
                    title="Delete"
                   >
                     <Trash2 size={20} />
                   </button>
                </div>
              </div>
            ))
          )}
        </div>
        
        <div className="p-4 border-t-2 border-slate-100 text-center">
            <Button onClick={onClose} variant="secondary">Close Gallery</Button>
        </div>
      </div>
    </div>
  );
};