
"use client";

import {
  useRef,
  useState,
  useMemo,
} from "react";

import type {
  PointerEvent as ReactPointerEvent,
} from "react";

import {
  Undo2,
  Redo2,
  Trash2,
  PenLine,
} from "lucide-react";

import type {
  SignaturePoint,
  SignatureStroke,
  SignatureSettings,
  CanvasDimensions,
  InputDevice,
} from "@/types/signature";

import {
  renderStroke,
  renderSignature,
} from "@/lib/signature-engine";

// ========================================
// 1. Component properties
// ========================================

interface SignatureCanvasProps {
  strokes: SignatureStroke[];
  settings: SignatureSettings;
  dimensions: CanvasDimensions;

  onStrokeComplete: (
    stroke: SignatureStroke
  ) => void;

  onUndo: () => void;
  onRedo: () => void;
  onClear: () => void;

  canUndo: boolean;
  canRedo: boolean;

  showBaseline?: boolean;
}

// ========================================
// 2. Input device detection
// ========================================

function getInputDevice(
  pointerType: string
): InputDevice {
  if (pointerType === "pen") {
    return "pen";
  }

  if (pointerType === "touch") {
    return "touch";
  }

  return "mouse";
}

// ========================================
// 3. Canvas component
// ========================================

export default function SignatureCanvas({
  strokes,
  settings,
  dimensions,
  onStrokeComplete,
  onUndo,
  onRedo,
  onClear,
  canUndo,
  canRedo,
  showBaseline = true,
}: SignatureCanvasProps) {

  const svgRef =
    useRef<SVGSVGElement>(null);

  const activeStrokeRef =
    useRef<SignatureStroke | null>(null);

  const pointerIdRef =
    useRef<number | null>(null);

  const [activeStroke, setActiveStroke] =
    useState<SignatureStroke | null>(null);

  const isDrawing = activeStroke !== null;

  // ========================================
  // 4. Coordinate conversion
  // ========================================

  function getSignaturePoint(
    event: PointerEvent
  ): SignaturePoint | null {

    const svg = svgRef.current;

    if (!svg) {
      return null;
    }

    const matrix = svg.getScreenCTM();

    if (!matrix) {
      return null;
    }

    const point = svg.createSVGPoint();

    point.x = event.clientX;
    point.y = event.clientY;

    const transformed = point.matrixTransform(
      matrix.inverse()
    );

    return {
      x: Math.max(
        0,
        Math.min(dimensions.width, transformed.x)
      ),

      y: Math.max(
        0,
        Math.min(dimensions.height, transformed.y)
      ),

      pressure:
        event.pointerType === "pen"
          ? Math.max(0, Math.min(1, event.pressure))
          : 0.5,

      timestamp: event.timeStamp,
    };
  }

  // ========================================
  // 5. Start drawing
  // ========================================

  function handlePointerDown(
    event: ReactPointerEvent<SVGSVGElement>
  ) {
    if (
      pointerIdRef.current !== null ||
      !event.isPrimary ||
      event.button !== 0
    ) {
      return;
    }

    const point = getSignaturePoint(
      event.nativeEvent
    );

    if (!point) {
      return;
    }

    event.preventDefault();

    event.currentTarget.setPointerCapture(
      event.pointerId
    );

    pointerIdRef.current = event.pointerId;

    const stroke: SignatureStroke = {
      id: crypto.randomUUID(),

      inputDevice: getInputDevice(
        event.pointerType
      ),

      points: [point],
    };

    activeStrokeRef.current = stroke;

    setActiveStroke(stroke);
  }

  // ========================================
  // 6. Capture pointer movement
  // ========================================

  function handlePointerMove(
    event: ReactPointerEvent<SVGSVGElement>
  ) {
    if (
      !activeStrokeRef.current ||
      pointerIdRef.current !== event.pointerId
    ) {
      return;
    }

    event.preventDefault();

    const nativeEvent = event.nativeEvent;

    // Capture additional hardware samples
    // when the browser supports them.

    const coalescedEvents =
      typeof nativeEvent.getCoalescedEvents
        === "function"
        ? nativeEvent.getCoalescedEvents()
        : [];

    const samples = coalescedEvents.length
      ? coalescedEvents
      : [nativeEvent];

    const newPoints = samples
      .map(getSignaturePoint)
      .filter(
        (point): point is SignaturePoint =>
          point !== null
      );

    if (!newPoints.length) {
      return;
    }

    const updatedStroke: SignatureStroke = {
      ...activeStrokeRef.current,

      points: [
        ...activeStrokeRef.current.points,
        ...newPoints,
      ],
    };

    activeStrokeRef.current = updatedStroke;

    setActiveStroke(updatedStroke);
  }

  // ========================================
  // 7. Complete stroke
  // ========================================

  function handlePointerUp(
    event: ReactPointerEvent<SVGSVGElement>
  ) {
    if (
      pointerIdRef.current !== event.pointerId
    ) {
      return;
    }

    const stroke = activeStrokeRef.current;

    const finalPoint = getSignaturePoint(
      event.nativeEvent
    );

    let completedStroke = stroke;

    if (stroke && finalPoint) {
      const previousPoint =
        stroke.points[stroke.points.length - 1];

      const distance = Math.hypot(
        finalPoint.x - previousPoint.x,
        finalPoint.y - previousPoint.y
      );

      if (distance > 0.5) {
        completedStroke = {
          ...stroke,
          points: [
            ...stroke.points,
            finalPoint,
          ],
        };
      }
    }

    activeStrokeRef.current = null;
    pointerIdRef.current = null;

    setActiveStroke(null);

    if (
      event.currentTarget.hasPointerCapture(
        event.pointerId
      )
    ) {
      event.currentTarget.releasePointerCapture(
        event.pointerId
      );
    }

    if (
      completedStroke &&
      completedStroke.points.length > 0
    ) {
      onStrokeComplete(completedStroke);
    }
  }

  // ========================================
  // 8. Cancel interrupted strokes
  // ========================================

  function handlePointerCancel(
    event: ReactPointerEvent<SVGSVGElement>
  ) {
    if (
      pointerIdRef.current !== event.pointerId
    ) {
      return;
    }

    activeStrokeRef.current = null;
    pointerIdRef.current = null;

    setActiveStroke(null);

    if (
      event.currentTarget.hasPointerCapture(
        event.pointerId
      )
    ) {
      event.currentTarget.releasePointerCapture(
        event.pointerId
      );
    }
  }

  // ========================================
  // 9. Render completed strokes
  // ========================================

  const renderedStrokes = useMemo(
    () =>
      renderSignature(
        strokes,
        settings,
        dimensions
      ),
    [strokes, settings, dimensions]
  );

  // ========================================
  // 10. Render active stroke
  // ========================================

  const renderedActiveStroke = useMemo(
    () =>
      activeStroke
        ? renderStroke(
            activeStroke,
            settings,
            dimensions,
            false
          )
        : null,
    [activeStroke, settings, dimensions]
  );

  const isEmpty =
    strokes.length === 0 && !activeStroke;

  // ========================================
  // 11. Component interface
  // ========================================

  return (
    <section
      className="panel overflow-hidden"
      aria-label="Signature drawing editor"
    >

      {/* Toolbar */}

      <div className="panel-header">

        <div className="flex items-center gap-2">

          <button
            type="button"
            className="btn-icon"
            onClick={onUndo}
            disabled={!canUndo || isDrawing}
            aria-label="Undo stroke"
            title="Undo"
          >
            <Undo2 size={18} />
          </button>

          <button
            type="button"
            className="btn-icon"
            onClick={onRedo}
            disabled={!canRedo || isDrawing}
            aria-label="Redo stroke"
            title="Redo"
          >
            <Redo2 size={18} />
          </button>

          <div className="mx-1 h-5 w-px bg-border" />

          <button
            type="button"
            className="btn-icon"
            onClick={onClear}
            disabled={
              strokes.length === 0 ||
              isDrawing
            }
            aria-label="Clear signature"
            title="Clear signature"
          >
            <Trash2 size={17} />
          </button>

        </div>

        <div className="flex items-center gap-2 text-xs text-muted">
          <PenLine size={14} />

          <span>
            Drawing canvas
          </span>
        </div>

      </div>

      {/* Interactive drawing surface */}

      <div className="signature-canvas">

        <svg
          ref={svgRef}

          viewBox={
            `0 0 ${dimensions.width} ` +
            `${dimensions.height}`
          }

          preserveAspectRatio="none"

          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerCancel}

          onLostPointerCapture={
            handlePointerCancel
          }

          onContextMenu={(event) =>
            event.preventDefault()
          }

          aria-label="Draw your signature here"

          style={{
            touchAction: "none",
            userSelect: "none",
          }}
        >

          {/* Drawing guideline */}

          {showBaseline && (
            <line
              x1={dimensions.width * 0.05}
              y1={dimensions.height * 0.75}
              x2={dimensions.width * 0.95}
              y2={dimensions.height * 0.75}
              className="signature-baseline"
              vectorEffect="non-scaling-stroke"
              pointerEvents="none"
            />
          )}

          {/* Previously completed strokes */}

          {renderedStrokes.map((stroke) => (
            <path
              key={stroke.id}
              d={stroke.path}
              fill={stroke.color}
              opacity={stroke.opacity}
              pointerEvents="none"
            />
          ))}

          {/* Stroke currently being drawn */}

          {renderedActiveStroke && (
            <path
              d={renderedActiveStroke.path}
              fill={renderedActiveStroke.color}
              opacity={renderedActiveStroke.opacity}
              pointerEvents="none"
            />
          )}

        </svg>

        {/* Empty-state instructions */}

        {isEmpty && (
          <div className="signature-placeholder">

            <div className="flex flex-col items-center gap-2">

              <PenLine
                size={28}
                strokeWidth={1.3}
              />

              <span>
                Draw your signature here
              </span>

              <span className="text-xs">
                Use your mouse, finger or stylus
              </span>

            </div>

          </div>
        )}

      </div>

      {/* Canvas status bar */}

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border px-5 py-3">

        <span className="text-xs text-muted">
          {strokes.length}{" "}
          {strokes.length === 1
            ? "stroke"
            : "strokes"}
        </span>

        <span className="text-xs text-muted">
          {isDrawing
            ? "Drawing..."
            : "Draw freely within the canvas"}
        </span>

        <span className="text-xs text-muted">
          {dimensions.width} × {dimensions.height}
        </span>

      </div>

    </section>
  );
}

