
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
  Settings2,
} from "lucide-react";

import type {
  SignaturePoint,
  SignatureStroke,
  SignatureSettings,
  CanvasDimensions,
  InputDevice,
} from "@/types/signature";

import {
  INK_COLORS,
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

  onSettingsChange?: (
    settings: SignatureSettings
  ) => void;

  onToggleBaseline?: () => void;
  onToggleRefinement?: () => void;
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
// 3. Mathematical helpers
// ========================================

function clamp(
  value: number,
  min: number,
  max: number
): number {
  return Math.min(
    Math.max(value, min),
    max
  );
}

function toRadians(value: number): number {
  return (value * Math.PI) / 180;
}

// ========================================
// 4. Inverse signature transformation
// ========================================

// Reverse the transformations applied by
// the signature engine so that newly drawn
// strokes remain aligned with the pointer.

function inverseTransformPoint(
  x: number,
  y: number,
  settings: SignatureSettings,
  dimensions: CanvasDimensions
): [number, number] {

  const centerX = dimensions.width / 2;
  const centerY = dimensions.height / 2;

  const localX = x - centerX;
  const localY = y - centerY;

  const rotation = toRadians(
    settings.rotation
  );

  const slant = Math.tan(
    toRadians(settings.slant)
  );

  const cos = Math.cos(rotation);
  const sin = Math.sin(rotation);

  // Reverse rotation.

  const unrotatedX =
    localX * cos + localY * sin;

  const unrotatedY =
    -localX * sin + localY * cos;

  // Reverse horizontal shear.

  const originalX =
    unrotatedX + unrotatedY * slant;

  const originalY = unrotatedY;

  return [
    originalX + centerX,
    originalY + centerY,
  ];
}

// ========================================
// 5. Main drawing component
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

  onSettingsChange,
  onToggleBaseline,
  onToggleRefinement,
}: SignatureCanvasProps) {

  const svgRef =
    useRef<SVGSVGElement>(null);

  const activeStrokeRef =
    useRef<SignatureStroke | null>(null);

  const pointerIdRef =
    useRef<number | null>(null);

  const drawingSettingsRef =
    useRef<SignatureSettings | null>(null);

  const animationFrameRef =
    useRef<number | null>(null);

  const [activeStroke, setActiveStroke] =
    useState<SignatureStroke | null>(null);

  const isDrawing = activeStroke !== null;

  // ========================================
  // 6. Coordinate conversion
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

    const transformed =
      point.matrixTransform(
        matrix.inverse()
      );

    const visibleX = clamp(
      transformed.x,
      0,
      dimensions.width
    );

    const visibleY = clamp(
      transformed.y,
      0,
      dimensions.height
    );

    const drawingSettings =
      drawingSettingsRef.current ??
      settings;

    const [x, y] = inverseTransformPoint(
      visibleX,
      visibleY,
      drawingSettings,
      dimensions
    );

    return {
      x,
      y,

      pressure:
        event.pointerType === "pen"
          ? clamp(event.pressure, 0, 1)
          : 0.5,

      timestamp: event.timeStamp,
    };
  }

  // ========================================
  // 7. Schedule visual updates
  // ========================================

  function scheduleRender() {

    if (animationFrameRef.current !== null) {
      return;
    }

    animationFrameRef.current =
      requestAnimationFrame(() => {

        animationFrameRef.current = null;

        const stroke =
          activeStrokeRef.current;

        if (!stroke) {
          return;
        }

        setActiveStroke({
          ...stroke,
          points: [...stroke.points],
        });

      });
  }

  function cancelScheduledRender() {

    if (animationFrameRef.current !== null) {

      cancelAnimationFrame(
        animationFrameRef.current
      );

      animationFrameRef.current = null;

    }
  }

  // ========================================
  // 8. Begin drawing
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

    drawingSettingsRef.current = {
      ...settings,
    };

    const point = getSignaturePoint(
      event.nativeEvent
    );

    if (!point) {

      drawingSettingsRef.current = null;

      return;
    }

    event.preventDefault();

    event.currentTarget.focus({
      preventScroll: true,
    });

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

    setActiveStroke({
      ...stroke,
      points: [...stroke.points],
    });
  }

  // ========================================
  // 9. Capture movement
  // ========================================

  function handlePointerMove(
    event: ReactPointerEvent<SVGSVGElement>
  ) {

    const stroke = activeStrokeRef.current;

    if (
      !stroke ||
      pointerIdRef.current !== event.pointerId
    ) {
      return;
    }

    event.preventDefault();

    const nativeEvent = event.nativeEvent;

    const coalescedEvents =
      typeof nativeEvent.getCoalescedEvents
        === "function"
        ? nativeEvent.getCoalescedEvents()
        : [];

    const samples =
      coalescedEvents.length > 0
        ? coalescedEvents
        : [nativeEvent];

    for (const sample of samples) {

      const point = getSignaturePoint(sample);

      if (!point) {
        continue;
      }

      const previous =
        stroke.points[stroke.points.length - 1];

      const distance = Math.hypot(
        point.x - previous.x,
        point.y - previous.y
      );

      const pressureDifference = Math.abs(
        point.pressure - previous.pressure
      );

      // Avoid unnecessary duplicate points.

      if (
        distance >= 0.25 ||
        pressureDifference >= 0.02
      ) {
        stroke.points.push(point);
      }

    }

    scheduleRender();
  }

  // ========================================
  // 10. Finish drawing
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

    if (stroke && finalPoint) {

      const previous =
        stroke.points[stroke.points.length - 1];

      const distance = Math.hypot(
        finalPoint.x - previous.x,
        finalPoint.y - previous.y
      );

      if (distance >= 0.25) {

        // Pointer-up pressure can be zero even
        // when the pen was pressed immediately
        // before release.

        stroke.points.push({
          ...finalPoint,
          pressure: previous.pressure,
        });

      }
    }

    cancelScheduledRender();

    activeStrokeRef.current = null;
    pointerIdRef.current = null;
    drawingSettingsRef.current = null;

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

    if (stroke && stroke.points.length > 0) {

      onStrokeComplete({
        ...stroke,
        points: [...stroke.points],
      });

    }
  }

  // ========================================
  // 11. Cancel interrupted drawing
  // ========================================

  function handlePointerCancel(
    event: ReactPointerEvent<SVGSVGElement>
  ) {

    if (
      pointerIdRef.current !== event.pointerId
    ) {
      return;
    }

    cancelScheduledRender();

    activeStrokeRef.current = null;
    pointerIdRef.current = null;
    drawingSettingsRef.current = null;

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
  // 12. Render completed strokes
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
  // 13. Render active stroke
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
  // 14. Canvas interface
  // ========================================

  return (
    <section
      className="panel overflow-hidden"
      aria-label="Signature drawing editor"
    >

      {/* Main toolbar */}

      <div className="editor-toolbar border-b border-border">

        <div className="flex items-center gap-2">

          <PenLine
            size={17}
            strokeWidth={1.6}
            className="text-primary"
            aria-hidden="true"
          />

          <h2 className="panel-title">
            Draw your signature
          </h2>

        </div>

        <div className="toolbar-group">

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

          <div className="toolbar-divider" />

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

      </div>

      {/* SVG drawing surface */}

      <div
        className="signature-canvas"
        style={{
          aspectRatio:
            `${dimensions.width} / ` +
            `${dimensions.height}`,
        }}
      >

        <svg
          ref={svgRef}

          viewBox={
            `0 0 ${dimensions.width} ` +
            `${dimensions.height}`
          }

          preserveAspectRatio="xMidYMid meet"

          tabIndex={0}

          aria-label="Signature drawing area"
          aria-describedby="drawing-instructions"

          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerCancel}
          onLostPointerCapture={handlePointerCancel}

          onContextMenu={(event) =>
            event.preventDefault()
          }

          style={{
            touchAction: "none",
            userSelect: "none",
          }}
        >

          {/* Writing guideline */}

          {showBaseline && (
            <line
              x1={dimensions.width * 0.05}
              y1={dimensions.height * 0.75}
              x2={dimensions.width * 0.95}
              y2={dimensions.height * 0.75}
              className="signature-baseline"
              vectorEffect="non-scaling-stroke"
              pointerEvents="none"
              aria-hidden="true"
            />
          )}

          {/* Completed strokes */}

          {renderedStrokes.map((stroke) => (
            <path
              key={stroke.id}
              d={stroke.path}
              fill={stroke.color}
              opacity={stroke.opacity}
              pointerEvents="none"
            />
          ))}

          {/* Active stroke */}

          {renderedActiveStroke && (
            <path
              d={renderedActiveStroke.path}
              fill={renderedActiveStroke.color}
              opacity={renderedActiveStroke.opacity}
              pointerEvents="none"
            />
          )}

        </svg>

        {/* Empty state */}

        {isEmpty && (
          <div
            className="signature-placeholder"
            aria-hidden="true"
          >

            <div className="flex flex-col items-center gap-2">

              <PenLine
                size={30}
                strokeWidth={1.2}
              />

              <span>
                Draw your signature here
              </span>

              <span className="text-xs">
                Mouse, finger or stylus
              </span>

            </div>

          </div>
        )}

      </div>

      {/* Quick refinement controls */}

      {onSettingsChange && (
        <div className="quick-controls">

          {/* Ink colours */}

          <div className="quick-control">

            <span className="quick-control-label">
              Ink
            </span>

            <div
              className="flex flex-wrap items-center gap-2.5"
              role="group"
              aria-label="Ink colour"
            >

              {INK_COLORS.map((ink) => (

                <button
                  key={ink.value}
                  type="button"
                  disabled={isDrawing}
                  className="color-swatch"

                  style={{
                    backgroundColor: ink.value,
                  }}

                  aria-label={`${ink.name} ink`}

                  aria-pressed={
                    settings.color.toLowerCase() ===
                    ink.value.toLowerCase()
                  }

                  title={ink.name}

                  onClick={() =>
                    onSettingsChange({
                      ...settings,
                      color: ink.value,
                    })
                  }
                />

              ))}

              <input
                type="color"
                value={settings.color}
                disabled={isDrawing}
                aria-label="Custom ink colour"
                title="Custom ink colour"

                onChange={(event) =>
                  onSettingsChange({
                    ...settings,
                    color: event.target.value,
                  })
                }

                className="h-7 w-7 rounded-md border border-border bg-white p-0.5"
              />

            </div>

          </div>

          {/* Thickness */}

          <div className="quick-control">

            <label
              htmlFor="quick-thickness"
              className="quick-control-label"
            >
              Thickness
            </label>

            <input
              id="quick-thickness"
              type="range"
              min={1}
              max={16}
              step={0.5}
              disabled={isDrawing}
              value={settings.thickness}

              aria-valuetext={
                `${settings.thickness} pixels`
              }

              onChange={(event) =>
                onSettingsChange({
                  ...settings,
                  thickness: Number(
                    event.target.value
                  ),
                })
              }
            />

            <span className="control-value">
              {settings.thickness} px
            </span>

          </div>

          {/* Refinement shortcut */}

          {onToggleRefinement && (
            <button
              type="button"
              className="btn-icon"
              disabled={isDrawing}
              onClick={onToggleRefinement}
              aria-label="Advanced refinement"
              title="Advanced refinement"
            >
              <Settings2 size={18} />
            </button>
          )}

        </div>
      )}

      {/* Canvas status */}

      <div className="editor-status">

        <span id="drawing-instructions">
          {isDrawing
            ? "Drawing..."
            : "Use your mouse, finger or stylus"}
        </span>

        <div className="flex flex-wrap items-center gap-4">

          {onToggleBaseline && (
            <label className="flex cursor-pointer items-center gap-2">

              <input
                type="checkbox"
                checked={showBaseline}
                onChange={onToggleBaseline}
                className="h-3.5 w-3.5 accent-primary"
              />

              Guideline

            </label>
          )}

          <span>
            {strokes.length}{" "}
            {strokes.length === 1
              ? "stroke"
              : "strokes"}
          </span>

        </div>

      </div>

    </section>
  );
}

