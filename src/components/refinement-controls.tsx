
"use client";

import { useState } from "react";

import {
  SlidersHorizontal,
  RotateCcw,
  ChevronDown,
  Info,
  PenTool,
  Waves,
} from "lucide-react";

import type {
  SignatureSettings,
  PenStyle,
} from "@/types/signature";

import {
  DEFAULT_SIGNATURE_SETTINGS,
} from "@/types/signature";

// ========================================
// 1. Component properties
// ========================================

interface RefinementControlsProps {
  settings: SignatureSettings;
  onChange: (settings: SignatureSettings) => void;

  open?: boolean;
  onToggle?: () => void;
}

// ========================================
// 2. Smoothing presets
// ========================================

const SMOOTHING_PRESETS = [
  {
    label: "Original",
    value: 0,
    description: "Preserve the original handwriting path.",
  },
  {
    label: "Light",
    value: 0.2,
    description: "Remove minor pointer irregularities.",
  },
  {
    label: "Natural",
    value: 0.35,
    description: "Smooth strokes while retaining character.",
  },
  {
    label: "Smooth",
    value: 0.7,
    description: "Strong curve and trajectory refinement.",
  },
  {
    label: "Ultra",
    value: 1,
    description: "Maximum smoothing for uneven handwriting.",
  },
] as const;

// ========================================
// 3. Pen style configuration
// ========================================

const PEN_STYLES: {
  value: PenStyle;
  label: string;
  description: string;
}[] = [
  {
    value: "ballpoint",
    label: "Ballpoint",
    description: "Clean and natural",
  },
  {
    value: "fountain",
    label: "Fountain",
    description: "Expressive and tapered",
  },
  {
    value: "marker",
    label: "Marker",
    description: "Bold and rounded",
  },
  {
    value: "monoline",
    label: "Monoline",
    description: "Consistent thickness",
  },
];

// ========================================
// 4. Reusable range control
// ========================================

interface RangeControlProps {
  id: string;
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  displayValue: string;
  description?: string;
  disabled?: boolean;
  onChange: (value: number) => void;
}

function RangeControl({
  id,
  label,
  value,
  min,
  max,
  step,
  displayValue,
  description,
  disabled = false,
  onChange,
}: RangeControlProps) {
  return (
    <div className="control-group">

      <label
        htmlFor={id}
        className="control-label"
      >
        {label}

        <span className="control-value">
          {displayValue}
        </span>
      </label>

      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        disabled={disabled}
        aria-valuetext={displayValue}
        aria-describedby={
          description
            ? `${id}-description`
            : undefined
        }
        onChange={(event) =>
          onChange(Number(event.target.value))
        }
      />

      {description && (
        <p
          id={`${id}-description`}
          className="text-[11px] leading-relaxed text-muted"
        >
          {description}
        </p>
      )}

    </div>
  );
}

// ========================================
// 5. Pen style preview
// ========================================

function PenStylePreview({
  style,
  color,
}: {
  style: PenStyle;
  color: string;
}) {

  return (
    <svg
      viewBox="0 0 100 36"
      className="h-9 w-full"
      aria-hidden="true"
    >

      {style === "ballpoint" && (
        <path
          d="M8 27 C25 4 35 5 43 20 S67 33 91 9"
          fill="none"
          stroke={color}
          strokeWidth="2"
          strokeLinecap="round"
        />
      )}

      {style === "fountain" && (
        <path
          d="
            M8 27
            C25 1 36 2 45 18
            S70 31 91 9
            C70 38 49 31 41 22
            S25 10 8 27
            Z
          "
          fill={color}
        />
      )}

      {style === "marker" && (
        <path
          d="M8 27 C25 4 35 5 43 20 S67 33 91 9"
          fill="none"
          stroke={color}
          strokeWidth="6"
          strokeLinecap="round"
        />
      )}

      {style === "monoline" && (
        <path
          d="M8 27 C25 4 35 5 43 20 S67 33 91 9"
          fill="none"
          stroke={color}
          strokeWidth="3"
          strokeLinecap="round"
        />
      )}

    </svg>
  );
}

// ========================================
// 6. Smoothing description
// ========================================

function getSmoothingDescription(
  strength: number
): string {

  if (strength === 0) {
    return "Trajectory smoothing is disabled.";
  }

  if (strength <= 0.2) {
    return "Gentle noise reduction for minor irregularities.";
  }

  if (strength <= 0.45) {
    return "Natural smoothing that retains most handwriting details.";
  }

  if (strength <= 0.75) {
    return "Strong smoothing for cleaner, more continuous curves.";
  }

  if (strength <= 0.9) {
    return "Intensive smoothing for uneven mouse-drawn signatures.";
  }

  return "Maximum smoothing. Small loops and sharp details may be reduced.";
}

// ========================================
// 7. Main refinement component
// ========================================

export default function RefinementControls({
  settings,
  onChange,
  open,
  onToggle,
}: RefinementControlsProps) {

  const [internalOpen, setInternalOpen] =
    useState(false);

  const [advancedOpen, setAdvancedOpen] =
    useState(false);

  const isOpen = open ?? internalOpen;

  const isMonoline =
    settings.penStyle === "monoline";

  // ========================================
  // 8. State management
  // ========================================

  function togglePanel() {

    if (onToggle) {
      onToggle();
      return;
    }

    setInternalOpen((previous) => !previous);
  }

  function updateSetting<
    K extends keyof SignatureSettings
  >(
    key: K,
    value: SignatureSettings[K]
  ) {

    onChange({
      ...settings,
      [key]: value,
    });
  }

  function applySmoothingPreset(
    value: number
  ) {

    onChange({
      ...settings,
      smoothing: value,
    });
  }

  function resetRefinement() {

    // Preserve the ink colour and thickness
    // selected through the canvas toolbar.

    onChange({
      ...DEFAULT_SIGNATURE_SETTINGS,

      color: settings.color,
      thickness: settings.thickness,
    });
  }

  // ========================================
  // 9. Refinement interface
  // ========================================

  return (
    <section
      className="disclosure"
      aria-label="Signature refinement"
    >

      {/* Collapsible panel heading */}

      <button
        type="button"
        className="disclosure-trigger"
        aria-expanded={isOpen}
        aria-controls="refinement-content"
        onClick={togglePanel}
      >

        <div className="flex items-center gap-3">

          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary-light text-primary">

            <SlidersHorizontal
              size={17}
              strokeWidth={1.7}
              aria-hidden="true"
            />

          </div>

          <div>

            <h2 className="disclosure-title">
              Advanced refinement
            </h2>

            <p className="disclosure-description">
              Smoothing, pen styles, pressure and geometry
            </p>

          </div>

        </div>

        <div className="flex shrink-0 items-center gap-3">

          <span className="hidden text-xs text-muted sm:inline">

            {Math.round(settings.smoothing * 100)}% smooth

          </span>

          <ChevronDown
            size={17}
            className={`text-muted transition-transform ${
              isOpen ? "rotate-180" : ""
            }`}
            aria-hidden="true"
          />

        </div>

      </button>

      {isOpen && (
        <div
          id="refinement-content"
          className="disclosure-content space-y-7"
        >

          {/* Reset refinement */}

          <div className="flex items-center justify-between gap-4">

            <p className="text-xs text-muted">

              Adjust your signature without redrawing it.

            </p>

            <button
              type="button"
              className="btn btn-ghost shrink-0"
              onClick={resetRefinement}
              title="Reset refinement settings"
            >

              <RotateCcw size={14} />

              Reset

            </button>

          </div>

          {/* ========================================
              SMOOTHING STUDIO
              ======================================== */}

          <div className="rounded-xl border border-border bg-background p-4 sm:p-5">

            <div className="mb-5 flex items-center gap-2">

              <Waves
                size={18}
                strokeWidth={1.7}
                className="text-primary"
              />

              <h3 className="font-sans text-sm font-semibold tracking-normal">

                Signature smoothing

              </h3>

            </div>

            {/* Smoothing presets */}

            <div
              className="grid grid-cols-2 gap-2 sm:grid-cols-5"
              role="group"
              aria-label="Smoothing presets"
            >

              {SMOOTHING_PRESETS.map((preset) => {

                const selected =
                  Math.abs(
                    settings.smoothing -
                    preset.value
                  ) < 0.0001;

                return (
                  <button
                    key={preset.value}
                    type="button"
                    title={preset.description}
                    aria-pressed={selected}
                    onClick={() =>
                      applySmoothingPreset(
                        preset.value
                      )
                    }
                    className={`rounded-lg border px-2 py-3 text-center transition-colors ${
                      selected
                        ? "border-primary bg-primary text-white"
                        : "border-border bg-surface hover:bg-surface-muted"
                    }`}
                  >

                    <span className="block text-xs font-medium">
                      {preset.label}
                    </span>

                    <span
                      className={`mt-1 block text-[10px] ${
                        selected
                          ? "text-white/70"
                          : "text-muted"
                      }`}
                    >

                      {Math.round(preset.value * 100)}%

                    </span>

                  </button>
                );

              })}

            </div>

            {/* Fine-grained smoothing slider */}

            <div className="mt-6">

              <RangeControl
                id="signature-smoothing"
                label="Smoothing strength"
                value={settings.smoothing}
                min={0}
                max={1}
                step={0.01}
                displayValue={
                  `${Math.round(settings.smoothing * 100)}%`
                }
                onChange={(value) =>
                  updateSetting(
                    "smoothing",
                    value
                  )
                }
              />

              <div className="mt-1 flex justify-between text-[10px] text-muted">

                <span>Original</span>

                <span>Maximum</span>

              </div>

            </div>

            {/* Dynamic smoothing feedback */}

            <div className="mt-4 flex items-start gap-2 rounded-lg border border-border bg-surface p-3">

              <Info
                size={15}
                className="mt-0.5 shrink-0 text-primary"
                aria-hidden="true"
              />

              <p className="text-xs leading-relaxed text-muted">

                {getSmoothingDescription(
                  settings.smoothing
                )}

              </p>

            </div>

            <p className="mt-3 text-[11px] text-muted">

              Your original drawing is preserved.
              Reduce smoothing at any time to restore
              handwriting details.

            </p>

          </div>

          {/* ========================================
              PEN STYLES
              ======================================== */}

          <div className="space-y-3">

            <div className="flex items-center gap-2">

              <PenTool
                size={16}
                strokeWidth={1.7}
                className="text-primary"
              />

              <h3 className="font-sans text-sm font-semibold tracking-normal">
                Pen style
              </h3>

            </div>

            <div
              className="grid grid-cols-2 gap-3 sm:grid-cols-4"
              role="group"
              aria-label="Pen styles"
            >

              {PEN_STYLES.map((style) => {

                const selected =
                  settings.penStyle === style.value;

                return (

                  <button
                    key={style.value}
                    type="button"
                    aria-pressed={selected}
                    onClick={() =>
                      updateSetting(
                        "penStyle",
                        style.value
                      )
                    }
                    className={`rounded-lg border p-3 text-left transition-colors ${
                      selected
                        ? "border-primary bg-primary-light"
                        : "border-border bg-surface hover:bg-surface-hover"
                    }`}
                  >

                    <PenStylePreview
                      style={style.value}
                      color={settings.color}
                    />

                    <span className="mt-2 block text-xs font-semibold">

                      {style.label}

                    </span>

                    <span className="mt-1 block text-[10px] text-muted">

                      {style.description}

                    </span>

                  </button>

                );

              })}

            </div>

          </div>

          {/* ========================================
              GEOMETRIC REFINEMENT
              ======================================== */}

          <div className="border-t border-border pt-5">

            <h3 className="mb-5 font-sans text-sm font-semibold tracking-normal">

              Shape and appearance

            </h3>

            <div className="control-grid">

              <RangeControl
                id="signature-slant"
                label="Slant"
                value={settings.slant}
                min={-30}
                max={30}
                step={1}
                displayValue={`${settings.slant}°`}
                description="Adjust the handwriting's horizontal lean."
                onChange={(value) =>
                  updateSetting("slant", value)
                }
              />

              <RangeControl
                id="signature-rotation"
                label="Rotation"
                value={settings.rotation}
                min={-45}
                max={45}
                step={1}
                displayValue={`${settings.rotation}°`}
                description="Change the overall signature angle."
                onChange={(value) =>
                  updateSetting("rotation", value)
                }
              />

              <RangeControl
                id="signature-opacity"
                label="Ink opacity"
                value={settings.opacity}
                min={0.1}
                max={1}
                step={0.01}
                displayValue={
                  `${Math.round(settings.opacity * 100)}%`
                }
                description="Adjust the darkness and transparency of the ink."
                onChange={(value) =>
                  updateSetting("opacity", value)
                }
              />

            </div>

          </div>

          {/* ========================================
              ADVANCED STROKE DYNAMICS
              ======================================== */}

          <div className="border-t border-border pt-4">

            <button
              type="button"
              aria-expanded={advancedOpen}
              aria-controls="stroke-dynamics"
              onClick={() =>
                setAdvancedOpen(
                  (previous) => !previous
                )
              }
              className="flex w-full items-center justify-between gap-4 text-sm font-medium"
            >

              <div className="text-left">

                Stroke dynamics

                <p className="mt-1 text-[11px] font-normal text-muted">

                  Fine-tune trajectory and simulated pen pressure.

                </p>

              </div>

              <ChevronDown
                size={16}
                className={`shrink-0 text-muted transition-transform ${
                  advancedOpen ? "rotate-180" : ""
                }`}
              />

            </button>

            {advancedOpen && (
              <div
                id="stroke-dynamics"
                className="mt-6 space-y-6"
              >

                <div className="grid gap-6 sm:grid-cols-2">

                  <RangeControl
                    id="signature-streamline"
                    label="Streamline"
                    value={settings.streamline}
                    min={0}
                    max={1}
                    step={0.01}
                    displayValue={
                      `${Math.round(settings.streamline * 100)}%`
                    }
                    description="Reduce small changes in the drawing trajectory."
                    onChange={(value) =>
                      updateSetting(
                        "streamline",
                        value
                      )
                    }
                  />

                  <RangeControl
                    id="signature-thinning"
                    label="Pressure variation"
                    value={settings.thinning}
                    min={0}
                    max={1}
                    step={0.01}
                    disabled={isMonoline}
                    displayValue={
                      isMonoline
                        ? "Disabled"
                        : `${Math.round(settings.thinning * 100)}%`
                    }
                    description={
                      isMonoline
                        ? "Monoline maintains consistent stroke thickness."
                        : "Control how pressure influences stroke thickness."
                    }
                    onChange={(value) =>
                      updateSetting(
                        "thinning",
                        value
                      )
                    }
                  />

                </div>

                {/* Simulated pressure toggle */}

                <div className="flex items-center justify-between gap-4 rounded-lg border border-border p-4">

                  <div>

                    <span
                      id="simulate-pressure-label"
                      className="text-sm font-medium"
                    >

                      Simulated pressure

                    </span>

                    <p
                      id="pressure-description"
                      className="mt-1 text-xs leading-relaxed text-muted"
                    >

                      Approximate pressure variation from
                      pointer movement. Stylus input uses
                      recorded pen pressure.

                    </p>

                  </div>

                  <button
                    type="button"
                    role="switch"
                    disabled={isMonoline}
                    aria-checked={
                      !isMonoline &&
                      settings.simulatePressure
                    }
                    aria-labelledby="simulate-pressure-label"
                    aria-describedby="pressure-description"
                    onClick={() =>
                      updateSetting(
                        "simulatePressure",
                        !settings.simulatePressure
                      )
                    }
                    className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${
                      !isMonoline &&
                      settings.simulatePressure
                        ? "bg-primary"
                        : "bg-gray-300"
                    }`}
                  >

                    <span
                      className={`absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white shadow-sm transition-transform ${
                        !isMonoline &&
                        settings.simulatePressure
                          ? "translate-x-5"
                          : "translate-x-0"
                      }`}
                    />

                  </button>

                </div>

              </div>
            )}

          </div>

        </div>
      )}

    </section>
  );
}

