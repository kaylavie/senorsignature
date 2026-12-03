
// ========================================
// 1. Input and stroke models
// ========================================

export type InputDevice = "mouse" | "touch" | "pen";

export interface SignaturePoint {
  x: number;
  y: number;
  pressure: number;
  timestamp: number;
}

export interface SignatureStroke {
  id: string;
  points: SignaturePoint[];
  inputDevice: InputDevice;
}

// ========================================
// 2. Signature refinement
// ========================================

export type PenStyle =
  | "ballpoint"
  | "fountain"
  | "marker"
  | "monoline";

export interface SignatureSettings {
  color: string;
  thickness: number;
  smoothing: number;
  thinning: number;
  streamline: number;
  simulatePressure: boolean;
  penStyle: PenStyle;
  slant: number;
  rotation: number;
  opacity: number;
}

export const DEFAULT_SIGNATURE_SETTINGS: SignatureSettings = {
  color: "#243b53",
  thickness: 4,
  smoothing: 0.65,
  thinning: 0.5,
  streamline: 0.5,
  simulatePressure: true,
  penStyle: "ballpoint",
  slant: 0,
  rotation: 0,
  opacity: 1,
};

// ========================================
// 3. Canvas configuration
// ========================================

export interface CanvasDimensions {
  width: number;
  height: number;
}

export const DEFAULT_CANVAS_DIMENSIONS: CanvasDimensions = {
  width: 900,
  height: 300,
};

// ========================================
// 4. Rendering models
// ========================================

export interface RenderedStroke {
  id: string;
  path: string;
  color: string;
  opacity: number;
}

export interface SignatureBounds {
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
  width: number;
  height: number;
}

// ========================================
// 5. Export configuration
// ========================================

export type ExportFormat = "png" | "svg" | "jpg";

export type ExportBackground =
  | "transparent"
  | "white"
  | "custom";

export type ExportScale = 1 | 2 | 3 | 4;

export interface ExportOptions {
  format: ExportFormat;
  background: ExportBackground;
  backgroundColor: string;
  scale: ExportScale;
  padding: number;
  autoCrop: boolean;
  quality: number;
  filename: string;
}

export const DEFAULT_EXPORT_OPTIONS: ExportOptions = {
  format: "png",
  background: "transparent",
  backgroundColor: "#ffffff",
  scale: 3,
  padding: 20,
  autoCrop: true,
  quality: 0.95,
  filename: "my-signature",
};

// ========================================
// 6. Editor state
// ========================================

export type EditorMode =
  | "draw"
  | "type"
  | "upload"
  | "phone";

export interface SignatureDocument {
  strokes: SignatureStroke[];
  settings: SignatureSettings;
  dimensions: CanvasDimensions;
}

export interface SignatureHistory {
  past: SignatureStroke[][];
  present: SignatureStroke[];
  future: SignatureStroke[][];
}

// ========================================
// 7. Ink presets
// ========================================

export const INK_COLORS = [
  { name: "Black", value: "#171717" },
  { name: "Deep Blue", value: "#243b53" },
  { name: "Royal Blue", value: "#2458a6" },
  { name: "Charcoal", value: "#444444" },
  { name: "Oxblood", value: "#732d39" },
  { name: "Forest Green", value: "#285943" },
] as const;

