export type AppState = 'sketching' | 'processing' | 'coloring';

export const DEFAULT_PALETTE = [
  '#FF3B30', // Red
  '#FF9500', // Orange
  '#FFCC00', // Yellow
  '#4CD964', // Green
  '#5AC8FA', // Light Blue
  '#007AFF', // Blue
  '#5856D6', // Purple
  '#FF2D55', // Pink
  '#FFFFFF', // White (Eraser)
  '#8E8E93', // Gray
];

export interface Point {
  x: number;
  y: number;
}

export interface SavedDrawing {
  id: string;
  date: number; // timestamp
  prompt: string;
  svgContent: string;
  fillState: Record<string, string>;
}