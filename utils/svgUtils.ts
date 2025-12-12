/**
 * Processes a raw SVG string to ensure it is suitable for the coloring app.
 * Specifically, it ensures all path/polygon/circle/rect/ellipse elements have a unique ID.
 */
export const prepareSvg = (rawSvg: string): string => {
  const parser = new DOMParser();
  const doc = parser.parseFromString(rawSvg, 'image/svg+xml');
  const svg = doc.querySelector('svg');

  if (!svg) return rawSvg;

  // Ensure full width/height
  svg.setAttribute('width', '100%');
  svg.setAttribute('height', '100%');

  const colorableElements = doc.querySelectorAll('path, circle, rect, polygon, ellipse');
  
  colorableElements.forEach((el, index) => {
    // Add ID if missing
    if (!el.id) {
      el.id = `shape-${index}-${Date.now().toString(36)}`;
    }
    
    // Ensure default fill is white if none exists, to make it clickable
    const currentFill = el.getAttribute('fill');
    if (!currentFill || currentFill === 'none') {
      el.setAttribute('fill', '#FFFFFF');
    }
    
    // Ensure clean strokes
    if (!el.getAttribute('stroke')) {
        el.setAttribute('stroke', '#000000');
    }
    el.setAttribute('stroke-width', '4');
    
    // Add transition for smooth coloring
    (el as SVGElement).style.transition = 'fill 0.3s ease';
  });

  return new XMLSerializer().serializeToString(doc);
};