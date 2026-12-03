
"use client";

import { useState } from "react";

import {
  SlidersHorizontal,
  RotateCcw,
  ChevronDown,
  PenTool,
} from "lucide-react";

import type {
  SignatureSettings,
  PenStyle,
} from "@/types/signature";

import {
  DEFAULT_SIGNATURE_SETTINGS,
  INK_COLORS,
} from "@/types/signature";

// ========================================
// 1. Component properties
// ========================================

interface RefinementControlsProps {
  settings: SignatureSettings;
  onChange: (settings: SignatureSettings) => void;
}

// ========================================
// 2. Pen style options
// ========================================

const PEN_STYLES: {
  value: PenStyle;
  label: string;
  description: string;
}[] = [
  {
    value: "ballpoint",
    label: "Ballpoint",
    description: "Clean, natural handwriting",
  },
  {
    value: "fountain",
    label: "Fountain",
    description: "Expressive, tapered strokes",
  },
  {
    value: "marker",
    label: "Marker",
    description: "Bold, rounded strokes",
  },
  {
    value: "monoline",
    label: "Monoline",
    description: "Uniform stroke thickness",
  },
];

// ========================================
// 3. Reusable range control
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
          className="text-xs text-muted"
        >
          {description}
        </p>
      )}

    </div>
  );
}

// ========================================
// 4. Main refinement component
// ========================================

export default function RefinementControls({
  settings,
  onChange,
}: RefinementControlsProps) {

  const [advancedOpen, setAdvancedOpen] =
    useState(false);

  // Update one setting without changing the others.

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

  function resetSettings() {
    onChange({
      ...DEFAULT_SIGNATURE_SETTINGS,
    });
  }

  return (
    <section
      className="panel"
      aria-label="Signature refinement controls"
    >

      {/* Panel heading */}

      <div className="panel-header">

        <div className="flex items-center gap-2">
          <SlidersHorizontal
            size={17}
            className="text-primary"
          />

          <h2 className="panel-title">
            Refinement
          </h2>
        </div>

        <button
          type="button"
          onClick={resetSettings}
          className="btn-icon"
          title="Reset refinement settings"
          aria-label="Reset refinement settings"
        >
          <RotateCcw size={16} />
        </button>

      </div>

      <div className="panel-body space-y-6">

        {/* Pen style */}

        <div className="control-group">

          <label
            htmlFor="pen-style"
            className="control-label"
          >
            Pen style
          </label>

          <div className="relative">

            <PenTool
              size={15}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted"
            />

            <select
              id="pen-style"
              value={settings.penStyle}
              onChange={(event) =>
                updateSetting(
                  "penStyle",
                  event.target.value as PenStyle
                )
              }
              className="w-full appearance-none rounded-lg border border-border bg-surface py-2.5 pl-9 pr-9 text-sm"
            >
              {PEN_STYLES.map((style) => (
                <option
                  key={style.value}
                  value={style.value}
                >
                  {style.label}
                </option>
              ))}
            </select>

            <ChevronDown
              size={15}
              className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-muted"
            />

          </div>

          <p className="text-xs text-muted">
            {
              PEN_STYLES.find(
                (style) =>
                  style.value === settings.penStyle
              )?.description
            }
          </p>

        </div>

        {/* Ink colour */}

        <div className="control-group">

          <span className="control-label">
            Ink colour

            <span className="control-value uppercase">
              {settings.color}
            </span>
          </span>

          <div className="flex flex-wrap items-center gap-3">

            {INK_COLORS.map((ink) => (
              <button
                key={ink.value}
                type="button"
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
                  updateSetting("color", ink.value)
                }
              />
            ))}

            {/* Custom colour picker */}

            <input
              type="color"
              value={settings.color}
              aria-label="Custom ink colour"
              title="Choose custom ink colour"
              onChange={(event) =>
                updateSetting(
                  "color",
                  event.target.value
                )
              }
              className="h-8 w-8 cursor-pointer rounded-md border border-border bg-white p-0.5"
            />

          </div>

        </div>

        <div className="border-t border-border" />

        {/* Core refinement controls */}

        <RangeControl
          id="signature-thickness"
          label="Thickness"
          value={settings.thickness}
          min={1}
          max={16}
          step={0.5}
          displayValue={`${settings.thickness} px`}
          onChange={(value) =>
            updateSetting("thickness", value)
          }
        />

        <RangeControl
          id="signature-smoothing"
          label="Smoothing"
          value={settings.smoothing}
          min={0}
          max={1}
          step={0.05}
          displayValue={
            `${Math.round(settings.smoothing * 100)}%`
          }
          description="Adjust the smoothness of the ink outline."
          onChange={(value) =>
            updateSetting("smoothing", value)
          }
        />

        <RangeControl
          id="signature-slant"
          label="Slant"
          value={settings.slant}
          min={-30}
          max={30}
          step={1}
          displayValue={`${settings.slant}°`}
          onChange={(value) =>
            updateSetting("slant", value)
          }
        />

        {/* Simulated pressure toggle */}

        <div className="flex items-start justify-between gap-4">

          <div>

            <label
              htmlFor="simulate-pressure"
              className="text-sm font-medium"
            >
              Simulated pressure
            </label>

            <p
              id="pressure-description"
              className="mt-1 text-xs text-muted"
            >
              Vary stroke thickness with drawing speed.
              Stylus input uses recorded pen pressure.
            </p>

          </div>

          <button
            id="simulate-pressure"
            type="button"
            role="switch"
            aria-checked={settings.simulatePressure}
            aria-labelledby="simulate-pressure-label"
            aria-describedby="pressure-description"
            onClick={() =>
              updateSetting(
                "simulatePressure",
                !settings.simulatePressure
              )
            }
            className={`relative mt-1 h-6 w-11 shrink-0 rounded-full transition-colors ${
              settings.simulatePressure
                ? "bg-primary"
                : "bg-gray-300"
            }`}
          >
            <span
              id="simulate-pressure-label"
              className="sr-only"
            >
              Simulated pressure
            </span>

            <span
              className={`absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white shadow-sm transition-transform ${
                settings.simulatePressure
                  ? "translate-x-5"
                  : "translate-x-0"
              }`}
            />
          </button>

        </div>

        {/* Advanced controls */}

        <div className="border-t border-border pt-4">

          <button
            type="button"
            aria-expanded={advancedOpen}
            aria-controls="advanced-refinement"
            onClick={() =>
              setAdvancedOpen(!advancedOpen)
            }
            className="flex w-full items-center justify-between text-sm font-medium"
          >
            Advanced settings

            <ChevronDown
              size={16}
              className={`text-muted transition-transform ${
                advancedOpen
                  ? "rotate-180"
                  : ""
              }`}
            />
          </button>

          {advancedOpen && (
            <div
              id="advanced-refinement"
              className="mt-5 space-y-6"
            >

              <RangeControl
                id="signature-streamline"
                label="Streamline"
                value={settings.streamline}
                min={0}
                max={1}
                step={0.05}
                displayValue={
                  `${Math.round(settings.streamline * 100)}%`
                }
                description="Reduce irregularities in the input trajectory."
                onChange={(value) =>
                  updateSetting("streamline", value)
                }
              />

              <RangeControl
                id="signature-thinning"
                label="Pressure variation"
                value={settings.thinning}
                min={0}
                max={1}
                step={0.05}
                displayValue={
                  `${Math.round(settings.thinning * 100)}%`
                }
                description="Control how strongly pressure affects stroke width."
                onChange={(value) =>
                  updateSetting("thinning", value)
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
                step={0.05}
                displayValue={
                  `${Math.round(settings.opacity * 100)}%`
                }
                onChange={(value) =>
                  updateSetting("opacity", value)
                }
              />

            </div>
          )}

        </div>

      </div>

    </section>
  );
}

