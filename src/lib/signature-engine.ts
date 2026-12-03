
import { getStroke } from "perfect-freehand";

import type {
  SignatureStroke,
  SignatureSettings,
  SignatureBounds,
  RenderedStroke,
  CanvasDimensions,
  PenStyle,
} from "@/types/signature";

// ========================================
// 1. Pen style presets
// ========================================

const PEN_PRESETS: Record<
  PenStyle,
  {
    sizeMultiplier: number;
    thinningMultiplier: number;
    taperStart: number;
    taperEnd: number;
  }
> = {
  ballpoint: {
    sizeMultiplier: 1,
    thinningMultiplier: 0.6,
    taperStart: 2,
    taperEnd: 4,
  },
  fountain: {
    sizeMultiplier: 1.3,
    thinningMultiplier: 1.4,
    taperStart: 5,
    taperEnd: 12,
  },
  marker: {
    sizeMultiplier: 2.2,
    thinningMultiplier: 0.2,
    taperStart: 0,
    taperEnd: 0,
  },
  monoline: {
    sizeMultiplier: 1,
    thinningMultiplier: 0,
    taperStart: 0,
    taperEnd: 0,
  },
};

type OutlinePoint = number[];

// ========================================
// 2. Mathematical helpers
// ========================================

function clamp(
  value: number,
  min: number,
  max: number
): number {
  return Math.min(Math.max(value, min), max);
}

function toRadians(degrees: number): number {
  return (degrees * Math.PI) / 180;
}

function midpoint(
  a: OutlinePoint,
  b: OutlinePoint
): [number, number] {
  return [
    (a[0] + b[0]) / 2,
    (a[1] + b[1]) / 2,
  ];
}

function round(value: number): number {
  return Math.round(value * 100) / 100;
}

// ========================================
// 3. Generate stroke outline
// ========================================

export function generateStrokeOutline(
  stroke: SignatureStroke,
  settings: SignatureSettings,
  complete = true
): OutlinePoint[] {
  if (stroke.points.length === 0) {
    return [];
  }

  const preset = PEN_PRESETS[settings.penStyle];

  const points = stroke.points.map((point) => [
    point.x,
    point.y,
    clamp(point.pressure, 0, 1),
  ]);

  return getStroke(points, {
    size: Math.max(
      0.5,
      settings.thickness * preset.sizeMultiplier
    ),

    thinning: clamp(
      settings.thinning * preset.thinningMultiplier,
      -1,
      1
    ),

    smoothing: clamp(settings.smoothing, 0, 1),

    streamline: clamp(settings.streamline, 0, 1),

    simulatePressure:
      stroke.inputDevice === "pen"
        ? false
        : settings.simulatePressure,

    start: {
      cap: true,
      taper: preset.taperStart,
    },

    end: {
      cap: true,
      taper: preset.taperEnd,
    },

    last: complete,
  });
}

// ========================================
// 4. Geometric transformations
// ========================================

export function transformOutline(
  outline: OutlinePoint[],
  settings: SignatureSettings,
  dimensions: CanvasDimensions
): OutlinePoint[] {
  const centerX = dimensions.width / 2;
  const centerY = dimensions.height / 2;

  const slant = Math.tan(
    toRadians(settings.slant)
  );

  const rotation = toRadians(settings.rotation);

  const cos = Math.cos(rotation);
  const sin = Math.sin(rotation);

  return outline.map(([x, y]) => {
    // Move the coordinate origin to canvas center.
    const localX = x - centerX;
    const localY = y - centerY;

    // Apply horizontal shear.
    const skewedX = localX - localY * slant;
    const skewedY = localY;

    // Apply rotation.
    const rotatedX =
      skewedX * cos - skewedY * sin;

    const rotatedY =
      skewedX * sin + skewedY * cos;

    // Restore the original coordinate origin.
    return [
      rotatedX + centerX,
      rotatedY + centerY,
    ];
  });
}

// ========================================
// 5. Convert outline to SVG path
// ========================================

export function outlineToSvgPath(
  outline: OutlinePoint[]
): string {
  if (outline.length < 3) {
    return "";
  }

  const first = outline[0];

  const commands: string[] = [
    `M ${round(first[0])} ${round(first[1])}`,
  ];

  for (let i = 0; i < outline.length; i++) {
    const current = outline[i];

    const next =
      outline[(i + 1) % outline.length];

    const [midX, midY] = midpoint(current, next);

    commands.push(
      `Q ${round(current[0])} ${round(current[1])} ` +
        `${round(midX)} ${round(midY)}`
    );
  }

  commands.push("Z");

  return commands.join(" ");
}

// ========================================
// 6. Render an individual stroke
// ========================================

export function renderStroke(
  stroke: SignatureStroke,
  settings: SignatureSettings,
  dimensions: CanvasDimensions,
  complete = true
): RenderedStroke {
  const outline = generateStrokeOutline(
    stroke,
    settings,
    complete
  );

  const transformed = transformOutline(
    outline,
    settings,
    dimensions
  );

  return {
    id: stroke.id,
    path: outlineToSvgPath(transformed),
    color: settings.color,
    opacity: clamp(settings.opacity, 0, 1),
  };
}

// ========================================
// 7. Render complete signature
// ========================================

export function renderSignature(
  strokes: SignatureStroke[],
  settings: SignatureSettings,
  dimensions: CanvasDimensions
): RenderedStroke[] {
  return strokes
    .map((stroke) =>
      renderStroke(
        stroke,
        settings,
        dimensions
      )
    )
    .filter((stroke) => stroke.path !== "");
}

// ========================================
// 8. Calculate signature bounds
// ========================================

export function getSignatureBounds(
  strokes: SignatureStroke[],
  settings: SignatureSettings,
  dimensions: CanvasDimensions
): SignatureBounds | null {
  let minX = Infinity;
  let minY = Infinity;

  let maxX = -Infinity;
  let maxY = -Infinity;

  let hasPoints = false;

  for (const stroke of strokes) {
    const outline = generateStrokeOutline(
      stroke,
      settings
    );

    const transformed = transformOutline(
      outline,
      settings,
      dimensions
    );

    for (const [x, y] of transformed) {
      minX = Math.min(minX, x);
      minY = Math.min(minY, y);

      maxX = Math.max(maxX, x);
      maxY = Math.max(maxY, y);

      hasPoints = true;
    }
  }

  if (!hasPoints) {
    return null;
  }

  return {
    minX,
    minY,
    maxX,
    maxY,
    width: Math.max(1, maxX - minX),
    height: Math.max(1, maxY - minY),
  };
}

// ========================================
// 9. Generate SVG viewBox
// ========================================

export function getSignatureViewBox(
  bounds: SignatureBounds | null,
  dimensions: CanvasDimensions,
  padding = 20
): string {
  if (!bounds) {
    return `0 0 ${dimensions.width} ${dimensions.height}`;
  }

  const safePadding = Math.max(0, padding);

  return [
    Math.floor(bounds.minX - safePadding),
    Math.floor(bounds.minY - safePadding),
    Math.ceil(bounds.maxX + safePadding) -
      Math.floor(bounds.minX - safePadding),
    Math.ceil(bounds.maxY + safePadding) -
      Math.floor(bounds.minY - safePadding),
  ].join(" ");
}

