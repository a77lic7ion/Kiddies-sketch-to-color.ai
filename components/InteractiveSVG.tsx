import React, { useEffect, useRef } from 'react';

interface InteractiveSVGProps {
  svgContent: string;
  fillState: Record<string, string>;
  onShapeClick: (id: string) => void;
}

export const InteractiveSVG: React.FC<InteractiveSVGProps> = ({ svgContent, fillState, onShapeClick }) => {
  const containerRef = useRef<HTMLDivElement>(null);

  // Handle coloring interaction
  const handleSvgClick = (e: React.MouseEvent<HTMLDivElement>) => {
    // We rely on event bubbling to catch clicks on SVG elements
    const target = e.target as SVGElement;
    
    // Check if the clicked element is colorable and has an ID
    if (['path', 'circle', 'rect', 'polygon', 'ellipse'].includes(target.tagName) && target.id) {
      onShapeClick(target.id);
    }
  };

  // Inject SVG content - only when the base SVG changes
  useEffect(() => {
    if (containerRef.current) {
      containerRef.current.innerHTML = svgContent;
    }
  }, [svgContent]);

  // Apply colors efficiently without re-rendering the whole DOM
  useEffect(() => {
    if (!containerRef.current) return;
    
    Object.entries(fillState).forEach(([id, color]) => {
      const element = containerRef.current?.querySelector(`#${id}`) as SVGElement;
      if (element) {
        element.style.fill = color;
      }
    });
  }, [fillState]);

  return (
    <div 
      ref={containerRef}
      onClick={handleSvgClick}
      className="w-full h-full aspect-square cursor-pointer touch-manipulation svg-container"
    />
  );
};