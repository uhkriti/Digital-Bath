
export enum ToolType {
  BRUSH = 'BRUSH',
  ERASER = 'ERASER',
  BLENDER = 'BLENDER',
  BUCKET = 'BUCKET'
}

export interface DrawingPoint {
  x: number;
  y: number;
  size: number;
  color: string;
  tool: ToolType;
}

export interface AppState {
  tool: ToolType;
  primaryColor: string;
  secondaryColor: string;
  backgroundColor: string;
  breathIntensity: number; // 0 to 1
  isDrawing: boolean;
  isAudioActive: boolean;
  isRainbow: boolean;
  baseSize: number;
}
