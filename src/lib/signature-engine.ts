
import { getStroke } from "perfect-freehand";

import type {
  SignaturePoint,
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
    taperStart: 0,
    taperEnd: 3,
  },

  fountain: {
    sizeMultiplier: 1.3,
    thinningMultiplier: 1.4,
    taperStart: 4,
    taperEnd: 10,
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

function round(value: number): number {
  return Math.round(value * 1000) / 1000;
}

function distance(
  a: SignaturePoint,
  b: SignaturePoint
): number {
  return Math.hypot(
    b.x - a.x,
    b.y - a.y
  );
}

function interpolate(
  a: SignaturePoint,
  b: SignaturePoint,
  t: number
): SignaturePoint {
  return {
    x: a.x + (b.x - a.x) * t,
    y: a.y + (b.y - a.y) * t,

    pressure:
      a.pressure +
      (b.pressure - a.pressure) * t,

    timestamp:
      a.timestamp +
      (b.timestamp - a.timestamp) * t,
  };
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

// ========================================
// 3. Noise reduction
// ========================================

// Remove points that are extremely close
// together while preserving stroke endpoints.

export function removeNoise(
  points: SignaturePoint[],
  threshold = 0.5
): SignaturePoint[] {

  if (points.length <= 2) {
    return points.map((point) => ({ ...point }));
  }

  const result: SignaturePoint[] = [
    { ...points[0] },
  ];

  for (let i = 1; i < points.length - 1; i++) {

    const current = points[i];

    const previous =
      result[result.length - 1];

    const pressureChange = Math.abs(
      current.pressure - previous.pressure
    );

    if (
      distance(previous, current) >= threshold ||
      pressureChange >= 0.05
    ) {
      result.push({ ...current });
    }
  }

  result.push({
    ...points[points.length - 1],
  });

  return result;
}

// ========================================
// 4. Uniform coordinate resampling
// ========================================

// Produce approximately evenly spaced points.
// This prevents irregular pointer sampling
// from excessively influencing smoothing.

export function resamplePoints(
  points: SignaturePoint[],
  spacing = 2
): SignaturePoint[] {

  if (points.length <= 2) {
    return points.map((point) => ({ ...point }));
  }

  let totalLength = 0;

  for (let i = 1; i < points.length; i++) {
    totalLength += distance(
      points[i - 1],
      points[i]
    );
  }

  if (totalLength === 0) {
    return [{ ...points[0] }];
  }

  // Bound the resampling workload for
  // unusually long or complex strokes.

  const MAX_RESAMPLED_POINTS = 6000;

  const interval = Math.max(
    0.5,
    spacing,
    totalLength / (MAX_RESAMPLED_POINTS - 2)
  );

  const result: SignaturePoint[] = [
    { ...points[0] },
  ];

  let traversed = 0;
  let nextSample = interval;

  for (let i = 1; i < points.length; i++) {

    const start = points[i - 1];
    const end = points[i];

    const segmentLength = distance(
      start,
      end
    );

    if (segmentLength === 0) {
      continue;
    }

    while (
      nextSample <= traversed + segmentLength
    ) {
      const t = clamp(
        (nextSample - traversed) /
          segmentLength,
        0,
        1
      );

      result.push(
        interpolate(start, end, t)
      );

      nextSample += interval;
    }

    traversed += segmentLength;
  }

  const last = points[points.length - 1];

  if (
    distance(
      result[result.length - 1],
      last
    ) > 0.001
  ) {
    result.push({ ...last });
  } else {
    result[result.length - 1] = {
      ...last,
    };
  }

  return result;
}

// ========================================
// 5. Gaussian-weighted trajectory smoothing
// ========================================

// Nearby points receive greater weight
// than distant points.
//
// Multiple passes progressively remove
// jitter while preserving the endpoints.

export function smoothTrajectory(
  points: SignaturePoint[],
  strength: number
): SignaturePoint[] {

  const amount = clamp(strength, 0, 1);

  if (
    points.length <= 2 ||
    amount === 0
  ) {
    return points.map((point) => ({ ...point }));
  }

  const radius = Math.min(
    Math.max(
      1,
      Math.round(amount * 10)
    ),
    Math.max(
      1,
      Math.floor((points.length - 1) / 2)
    )
  );

  const passes = Math.max(
    1,
    Math.ceil(amount * 5)
  );

  const sigma = Math.max(
    0.75,
    radius / 2
  );

  const weights = Array.from(
    { length: radius * 2 + 1 },
    (_, index) => {

      const offset = index - radius;

      return Math.exp(
        -(offset * offset) /
          (2 * sigma * sigma)
      );
    }
  );

  let result = points.map(
    (point) => ({ ...point })
  );

  for (let pass = 0; pass < passes; pass++) {

    const source = result;

    result = source.map((point, index) => {

      // Keep the first and last points
      // anchored to their original positions.

      if (
        index === 0 ||
        index === source.length - 1
      ) {
        return { ...point };
      }

      let sumX = 0;
      let sumY = 0;
      let sumPressure = 0;
      let totalWeight = 0;

      for (
        let offset = -radius;
        offset <= radius;
        offset++
      ) {

        const sampleIndex =
          index + offset;

        if (
          sampleIndex < 0 ||
          sampleIndex >= source.length
        ) {
          continue;
        }

        const sample = source[sampleIndex];

        const weight =
          weights[offset + radius];

        sumX += sample.x * weight;
        sumY += sample.y * weight;

        sumPressure +=
          sample.pressure * weight;

        totalWeight += weight;
      }

      const averagedX = sumX / totalWeight;
      const averagedY = sumY / totalWeight;

      const averagedPressure =
        sumPressure / totalWeight;

      // Blend the smoothed position with
      // the original position for this pass.

      return {
        x:
          point.x +
          (averagedX - point.x) * amount,

        y:
          point.y +
          (averagedY - point.y) * amount,

        pressure: clamp(
          point.pressure +
            (averagedPressure -
              point.pressure) *
              amount,
          0,
          1
        ),

        timestamp: point.timestamp,
      };
    });
  }

  return result;
}

// ========================================
// 6. Complete point processing pipeline
// ========================================

export function processStrokePoints(
  points: SignaturePoint[],
  settings: SignatureSettings,
  complete = true
): SignaturePoint[] {

  if (points.length <= 2) {
    return points.map((point) => ({ ...point }));
  }

  const smoothing = clamp(
    settings.smoothing,
    0,
    1
  );

  if (smoothing === 0) {
    return points.map((point) => ({ ...point }));
  }

  // Stage 1: remove input noise.

  const cleaned = removeNoise(
    points,
    0.25 + smoothing * 0.75
  );

  // Stage 2: normalize point spacing.

  const resampled = resamplePoints(
    cleaned,
    2
  );

  // Stage 3: smooth the handwriting path.
  //
  // Use lighter preprocessing while drawing
  // to reduce latency under the pointer.
  //
  // Apply full smoothing after pointer-up.

  const trajectoryStrength = complete
    ? smoothing
    : smoothing * 0.35;

  return smoothTrajectory(
    resampled,
    trajectoryStrength
  );
}

// ========================================
// 7. Generate individual stroke outline
// ========================================

export function generateStrokeOutline(
  stroke: SignatureStroke,
  settings: SignatureSettings,
  complete = true
): OutlinePoint[] {

  if (stroke.points.length === 0) {
    return [];
  }

  const preset =
    PEN_PRESETS[settings.penStyle];

  const processed = processStrokePoints(
    stroke.points,
    settings,
    complete
  );

  const smoothing = clamp(
    settings.smoothing,
    0,
    1
  );

  const simulatePressure =
    stroke.inputDevice !== "pen" &&
    settings.simulatePressure;

  const points = processed.map((point) => [
    point.x,
    point.y,
    clamp(point.pressure, 0, 1),
  ]);

  const size = Math.max(
    0.5,
    settings.thickness *
      preset.sizeMultiplier
  );

  // Preserve small dots and punctuation.

  const first = processed[0];

  const isDot = processed.every(
    (point) =>
      distance(first, point) < 0.5
  );

  if (isDot) {

    const radius = size / 2;

    return Array.from(
      { length: 16 },
      (_, index) => {

        const angle =
          (index / 16) * Math.PI * 2;

        return [
          first.x +
            Math.cos(angle) * radius,

          first.y +
            Math.sin(angle) * radius,
        ];
      }
    );
  }

  return getStroke(points, {

    size,

    thinning: clamp(
      settings.thinning *
        preset.thinningMultiplier,
      -1,
      1
    ),

    smoothing,

    streamline: clamp(
      settings.streamline,
      0,
      1
    ),

    simulatePressure,

    start: {
      cap: true,
      taper: preset.taperStart,
    },

    end: {
      cap: true,
      taper: complete
        ? preset.taperEnd
        : 0,
    },

    last: complete,
  });
}

// ========================================
// 8. Geometric transformations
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

  const rotation = toRadians(
    settings.rotation
  );

  const cos = Math.cos(rotation);
  const sin = Math.sin(rotation);

  return outline.map(([x, y]) => {

    const localX = x - centerX;
    const localY = y - centerY;

    const skewedX =
      localX - localY * slant;

    const skewedY = localY;

    return [
      skewedX * cos -
        skewedY * sin +
        centerX,

      skewedX * sin +
        skewedY * cos +
        centerY,
    ];
  });
}

// ========================================
// 9. Generate smooth closed SVG paths
// ========================================

// Start at the midpoint of the final and
// first outline vertices.
//
// Each quadratic curve ends at the midpoint
// of its current and next outline vertices.
//
// This produces a smoother closing seam.

export function outlineToSvgPath(
  outline: OutlinePoint[]
): string {

  if (outline.length < 3) {
    return "";
  }

  const first = outline[0];

  const last =
    outline[outline.length - 1];

  const [startX, startY] =
    midpoint(last, first);

  const commands: string[] = [
    `M ${round(startX)} ${round(startY)}`,
  ];

  for (let i = 0; i < outline.length; i++) {

    const current = outline[i];

    const next =
      outline[(i + 1) % outline.length];

    const [midX, midY] =
      midpoint(current, next);

    commands.push(
      `Q ${round(current[0])} ` +
      `${round(current[1])} ` +
      `${round(midX)} ${round(midY)}`
    );
  }

  commands.push("Z");

  return commands.join(" ");
}

// ========================================
// 10. Render an individual stroke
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

    path: outlineToSvgPath(
      transformed
    ),

    color: settings.color,

    opacity: clamp(
      settings.opacity,
      0,
      1
    ),
  };
}

// ========================================
// 11. Render the complete signature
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
    .filter(
      (stroke) => stroke.path !== ""
    );
}

// ========================================
// 12. Calculate signature boundaries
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
      settings,
      true
    );

    const transformed = transformOutline(
      outline,
      settings,
      dimensions
    );

    for (const [x, y] of transformed) {

      if (
        !Number.isFinite(x) ||
        !Number.isFinite(y)
      ) {
        continue;
      }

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

    width: Math.max(
      1,
      maxX - minX
    ),

    height: Math.max(
      1,
      maxY - minY
    ),
  };
}

// ========================================
// 13. Generate cropped SVG viewBox
// ========================================

export function getSignatureViewBox(
  bounds: SignatureBounds | null,
  dimensions: CanvasDimensions,
  padding = 20
): string {

  if (!bounds) {
    return (
      `0 0 ${dimensions.width} ` +
      `${dimensions.height}`
    );
  }

  const safePadding = Math.max(
    0,
    padding
  );

  // Include a small safety margin to
  // protect antialiased edge pixels.

  const margin = safePadding + 1;

  const x = Math.floor(
    bounds.minX - margin
  );

  const y = Math.floor(
    bounds.minY - margin
  );

  const width = Math.max(
    1,
    Math.ceil(bounds.maxX + margin) - x
  );

  const height = Math.max(
    1,
    Math.ceil(bounds.maxY + margin) - y
  );

  return [
    x,
    y,
    width,
    height,
  ].join(" ");
}

