import React, { useRef, useState, useEffect, useCallback } from 'react';
import { Button } from './Button';
import { Trash2, Wand2, Image as ImageIcon, Camera } from 'lucide-react';
import { Point } from '../types';

interface CanvasInputProps {
  onSubmit: (base64Image: string, prompt: string) => void;
}

export const CanvasInput: React.FC<CanvasInputProps> = ({ onSubmit }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [hasContent, setHasContent] = useState(false);
  const [prompt, setPrompt] = useState("");
  const lastPoint = useRef<Point | null>(null);

  // Initialize canvas only once on mount to prevent clearing on mobile keyboard resize
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Initial setup
    const parent = canvas.parentElement;
    if (parent) {
      canvas.width = parent.clientWidth;
      canvas.height = parent.clientHeight;
    }
    
    // Default background
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Drawing styles
    ctx.lineWidth = 8;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#000000';
  }, []); // Empty dependency array = run once

  const getCoordinates = (e: React.MouseEvent | React.TouchEvent): Point | null => {
    const canvas = canvasRef.current;
    if (!canvas) return null;

    const rect = canvas.getBoundingClientRect();
    let clientX, clientY;

    if ('touches' in e) {
      // e.preventDefault() is handled in listeners to allow scrolling elsewhere if needed
      // but for drawing we usually prevent default
      if (e.touches.length === 0) return null;
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else {
      clientX = (e as React.MouseEvent).clientX;
      clientY = (e as React.MouseEvent).clientY;
    }

    return {
      x: clientX - rect.left,
      y: clientY - rect.top
    };
  };

  const startDrawing = (e: React.MouseEvent | React.TouchEvent) => {
    // Only prevent default if we are inside the canvas to allow scrolling page otherwise
    if (e.target === canvasRef.current) {
        e.preventDefault();
    }
    
    const coords = getCoordinates(e);
    if (!coords) return;

    setIsDrawing(true);
    setHasContent(true);
    lastPoint.current = coords;

    const ctx = canvasRef.current?.getContext('2d');
    if (ctx) {
      ctx.beginPath();
      ctx.arc(coords.x, coords.y, ctx.lineWidth / 2, 0, Math.PI * 2);
      ctx.fill();
    }
  };

  const draw = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isDrawing || !lastPoint.current) return;
    if (e.target === canvasRef.current) {
        e.preventDefault();
    }

    const coords = getCoordinates(e);
    if (!coords) return;

    const ctx = canvasRef.current?.getContext('2d');
    if (ctx) {
      ctx.beginPath();
      ctx.moveTo(lastPoint.current.x, lastPoint.current.y);
      ctx.lineTo(coords.x, coords.y);
      ctx.stroke();
    }

    lastPoint.current = coords;
  };

  const stopDrawing = () => {
    setIsDrawing(false);
    lastPoint.current = null;
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    setHasContent(false);
    setPrompt("");
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const canvas = canvasRef.current;
        const ctx = canvas?.getContext('2d');
        if (canvas && ctx) {
          // Clear and fill white first
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(0, 0, canvas.width, canvas.height);

          // Calculate scale to fit "contain"
          const scale = Math.min(
            canvas.width / img.width,
            canvas.height / img.height
          );
          const x = (canvas.width / 2) - (img.width / 2) * scale;
          const y = (canvas.height / 2) - (img.height / 2) * scale;
          
          ctx.drawImage(img, x, y, img.width * scale, img.height * scale);
          setHasContent(true);
        }
      };
      img.src = event.target?.result as string;
    };
    reader.readAsDataURL(file);
  };

  const triggerFileUpload = () => {
    fileInputRef.current?.click();
  };

  const handleSubmit = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dataUrl = canvas.toDataURL('image/png');
    onSubmit(dataUrl, prompt);
  };

  return (
    <div className="flex flex-col h-full gap-4">
      {/* Drawing Area */}
      <div className="relative flex-1 rounded-2xl overflow-hidden bg-white touch-none cursor-crosshair border-2 border-slate-100 group">
        <canvas
          ref={canvasRef}
          className="w-full h-full block touch-none"
          onMouseDown={startDrawing}
          onMouseMove={draw}
          onMouseUp={stopDrawing}
          onMouseLeave={stopDrawing}
          onTouchStart={startDrawing}
          onTouchMove={draw}
          onTouchEnd={stopDrawing}
        />
        
        {/* Upload Overlay Button (visible when empty or via hover?) - Keeping it separate for clarity */}
      </div>
      
      {/* Tools Row */}
      <div className="flex gap-2 justify-center">
         <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleImageUpload} 
            accept="image/*" 
            className="hidden" 
         />
         <button 
            onClick={triggerFileUpload}
            className="flex items-center gap-2 px-4 py-2 bg-white border-2 border-slate-200 rounded-xl text-slate-600 font-bold hover:bg-slate-50 transition-colors"
            title="Upload photo"
         >
            <Camera size={20} />
            <span className="text-sm">Photo/Upload</span>
         </button>
      </div>

      {/* Text Input */}
      <div className="w-full">
        <input 
          type="text" 
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="Describe your drawing (e.g., 'Peppa Pig jumping in mud')"
          className="w-full p-4 text-lg rounded-xl border-2 border-slate-300 bg-white text-slate-900 focus:border-kid-blue focus:ring-4 focus:ring-kid-blue/20 outline-none transition-all placeholder:text-slate-400 font-bold"
        />
      </div>

      {/* Action Buttons */}
      <div className="flex justify-between gap-4">
        <Button 
          onClick={clearCanvas} 
          variant="danger" 
          aria-label="Clear drawing"
          className="flex items-center gap-2"
        >
          <Trash2 size={24} />
          Clear
        </Button>
        <Button 
          onClick={handleSubmit} 
          disabled={!hasContent}
          variant="primary"
          className="flex-1 flex items-center justify-center gap-2"
        >
          <Wand2 size={24} />
          Make Magic!
        </Button>
      </div>
    </div>
  );
};