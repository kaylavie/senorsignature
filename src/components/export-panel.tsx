
"use client";

import { useState, useMemo } from "react";

import {
  Download,
  Copy,
  Check,
  ImageDown,
  ChevronDown,
  LoaderCircle,
  AlertCircle,
  Settings2,
  ShieldCheck,
} from "lucide-react";

import type {
  SignatureDocument,
  ExportOptions,
  ExportFormat,
  ExportBackground,
  ExportScale,
} from "@/types/signature";

import {
  DEFAULT_EXPORT_OPTIONS,
} from "@/types/signature";

import {
  createSignaturePreviewUrl,
  getExportDimensions,
  downloadSignature,
  copySignatureToClipboard,
} from "@/lib/signature-export";

// ========================================
// 1. Component properties
// ========================================

interface ExportPanelProps {
  document: SignatureDocument;
  options: ExportOptions;
  onChange: (options: ExportOptions) => void;
}

// ========================================
// 2. Export configuration
// ========================================

const FORMATS: {
  value: ExportFormat;
  label: string;
  description: string;
}[] = [
  {
    value: "png",
    label: "PNG",
    description:
      "Recommended for Word documents, PDFs and transparent backgrounds.",
  },
  {
    value: "svg",
    label: "SVG",
    description:
      "Scalable vector graphics without resolution loss.",
  },
  {
    value: "jpg",
    label: "JPG",
    description:
      "Widely compatible image format with a solid background.",
  },
];

const SCALES: ExportScale[] = [1, 2, 3, 4];

const BACKGROUND_LABELS: Record<
  ExportBackground,
  string
> = {
  transparent: "Transparent",
  white: "White background",
  custom: "Custom background",
};

// ========================================
// 3. Main export component
// ========================================

export default function ExportPanel({
  document,
  options,
  onChange,
}: ExportPanelProps) {

  const [busy, setBusy] =
    useState<"download" | "copy" | null>(null);

  const [advancedOpen, setAdvancedOpen] =
    useState(false);

  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const hasSignature = document.strokes.some(
    (stroke) => stroke.points.length > 0
  );

  // ========================================
  // 4. Live preview and output dimensions
  // ========================================

  const previewUrl = useMemo(() => {

    if (!hasSignature) {
      return null;
    }

    return createSignaturePreviewUrl(
      document,
      options
    );

  }, [document, options, hasSignature]);

  const dimensions = useMemo(
    () => getExportDimensions(
      document,
      options
    ),
    [document, options]
  );

  const selectedFormat = FORMATS.find(
    (format) =>
      format.value === options.format
  );

  const isTransparent =
    options.background === "transparent" &&
    options.format !== "jpg";

  // ========================================
  // 5. Update export settings
  // ========================================

  function updateOption<
    K extends keyof ExportOptions
  >(
    key: K,
    value: ExportOptions[K]
  ) {

    setFeedback(null);

    onChange({
      ...options,
      [key]: value,
    });
  }

  function changeFormat(
    format: ExportFormat
  ) {

    setFeedback(null);

    onChange({
      ...options,

      format,

      background:
        format === "jpg" &&
        options.background === "transparent"
          ? "white"
          : options.background,
    });
  }

  function resetOptions() {

    setFeedback(null);

    onChange({
      ...DEFAULT_EXPORT_OPTIONS,
    });
  }

  // ========================================
  // 6. Download handler
  // ========================================

  async function handleDownload() {

    if (!hasSignature || busy) {
      return;
    }

    setBusy("download");
    setFeedback(null);

    try {

      await downloadSignature(
        document,
        options
      );

      setFeedback({
        type: "success",

        message:
          `${options.format.toUpperCase()} download started.`,
      });

    } catch (error) {

      setFeedback({
        type: "error",

        message:
          error instanceof Error
            ? error.message
            : "Unable to download your signature.",
      });

    } finally {

      setBusy(null);

    }
  }

  // ========================================
  // 7. Clipboard handler
  // ========================================

  async function handleCopy() {

    if (!hasSignature || busy) {
      return;
    }

    setBusy("copy");
    setFeedback(null);

    try {

      await copySignatureToClipboard(
        document,
        options
      );

      setFeedback({
        type: "success",

        message:
          "Signature copied as PNG. Paste it into a compatible document editor.",
      });

    } catch (error) {

      setFeedback({
        type: "error",

        message:
          error instanceof Error
            ? error.message
            : "Clipboard copying failed. Download the image instead.",
      });

    } finally {

      setBusy(null);

    }
  }

  // ========================================
  // 8. Main export interface
  // ========================================

  return (
    <section
      className="panel overflow-hidden"
      aria-label="Signature export"
    >

      {/* Panel header */}

      <div className="panel-header">

        <div className="flex items-center gap-2">

          <ImageDown
            size={17}
            strokeWidth={1.7}
            className="text-primary"
            aria-hidden="true"
          />

          <h2 className="panel-title">
            Export your signature
          </h2>

        </div>

        <span className="text-xs text-muted">

          {hasSignature
            ? `${dimensions.pixelWidth} × ${dimensions.pixelHeight} px`
            : "Awaiting signature"}

        </span>

      </div>

      {/* Horizontal export workspace */}

      <div className="export-workspace">

        {/* ========================================
            LEFT: LIVE PREVIEW
            ======================================== */}

        <div className="min-w-0 space-y-3">

          <div className="flex items-center justify-between gap-2">

            <span className="text-xs font-medium">
              Image preview
            </span>

            <span className="text-[11px] text-muted">

              {options.format.toUpperCase()}

            </span>

          </div>

          <div
            className={`export-preview ${
              isTransparent
                ? "transparent-background"
                : ""
            }`}
            style={{
              minHeight: "150px",

              backgroundColor:
                options.background === "custom"
                  ? options.backgroundColor
                  : "#ffffff",
            }}
          >

            {previewUrl ? (

              // Locally generated SVG preview.
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={previewUrl}
                alt="Preview of your signature image"
                draggable={false}
              />

            ) : (

              <div className="flex flex-col items-center gap-2 text-center text-muted">

                <ImageDown
                  size={28}
                  strokeWidth={1.2}
                  aria-hidden="true"
                />

                <span className="text-xs">
                  Your signature will appear here
                </span>

                <span className="text-[10px]">
                  Draw a signature to enable export
                </span>

              </div>

            )}

          </div>

          {/* Export summary */}

          <div className="export-summary">

            <span>

              {BACKGROUND_LABELS[
                options.background
              ]}

            </span>

            <span aria-hidden="true">
              ·
            </span>

            <span>
              {options.scale}× scale
            </span>

            {options.autoCrop && (
              <>

                <span aria-hidden="true">
                  ·
                </span>

                <span className="flex items-center gap-1">

                  <Check
                    size={12}
                    className="text-success"
                  />

                  Auto crop

                </span>

              </>
            )}

          </div>

        </div>

        {/* ========================================
            RIGHT: PRIMARY EXPORT ACTIONS
            ======================================== */}

        <div className="min-w-0 space-y-4">

          {/* Format selection */}

          <div className="control-group">

            <span className="control-label">
              Image format
            </span>

            <div
              className="grid grid-cols-3 gap-2"
              role="group"
              aria-label="Image format"
            >

              {FORMATS.map((format) => {

                const selected =
                  options.format === format.value;

                return (
                  <button
                    key={format.value}
                    type="button"
                    aria-pressed={selected}
                    disabled={busy !== null}
                    onClick={() =>
                      changeFormat(format.value)
                    }
                    className={`rounded-lg border px-3 py-3 text-sm font-medium transition-colors ${
                      selected
                        ? "border-primary bg-primary-light text-primary"
                        : "border-border bg-surface hover:bg-surface-hover"
                    }`}
                  >

                    {format.label}

                  </button>
                );

              })}

            </div>

            <p className="text-xs leading-relaxed text-muted">

              {selectedFormat?.description}

            </p>

          </div>

          {/* Download and clipboard buttons */}

          <div className="export-actions">

            <button
              type="button"
              disabled={
                !hasSignature ||
                busy !== null
              }
              onClick={handleDownload}
              className="btn btn-primary"
            >

              {busy === "download" ? (

                <LoaderCircle
                  size={17}
                  className="animate-spin"
                  aria-hidden="true"
                />

              ) : (

                <Download
                  size={17}
                  strokeWidth={1.7}
                  aria-hidden="true"
                />

              )}

              {busy === "download"
                ? "Preparing..."
                : `Download ${options.format.toUpperCase()}`}

            </button>

            <button
              type="button"
              disabled={
                !hasSignature ||
                busy !== null
              }
              onClick={handleCopy}
              className="btn btn-secondary"
            >

              {busy === "copy" ? (

                <LoaderCircle
                  size={17}
                  className="animate-spin"
                  aria-hidden="true"
                />

              ) : (

                <Copy
                  size={17}
                  strokeWidth={1.7}
                  aria-hidden="true"
                />

              )}

              {busy === "copy"
                ? "Copying..."
                : "Copy image"}

            </button>

          </div>

          <p className="text-[11px] leading-relaxed text-muted">

            Clipboard images are copied as PNG.
            Paste into Word, Google Docs or another
            compatible application.

          </p>

          {/* Status feedback */}

          {feedback && (

            <div
              role={
                feedback.type === "error"
                  ? "alert"
                  : "status"
              }
              className={`flex items-start gap-2 rounded-lg border p-3 text-xs leading-relaxed ${
                feedback.type === "success"
                  ? "border-success/20 bg-success/5 text-success"
                  : "border-error/20 bg-error/5 text-error"
              }`}
            >

              {feedback.type === "success" ? (

                <Check
                  size={16}
                  className="shrink-0"
                  aria-hidden="true"
                />

              ) : (

                <AlertCircle
                  size={16}
                  className="shrink-0"
                  aria-hidden="true"
                />

              )}

              <span>
                {feedback.message}
              </span>

            </div>

          )}

        </div>

      </div>

      {/* ========================================
          ADVANCED EXPORT SETTINGS
          ======================================== */}

      <div className="border-t border-border">

        <button
          type="button"
          aria-expanded={advancedOpen}
          aria-controls="export-settings-content"
          onClick={() =>
            setAdvancedOpen(
              (previous) => !previous
            )
          }
          className="flex w-full items-center justify-between gap-3 px-5 py-4 text-left transition-colors hover:bg-surface-hover"
        >

          <div className="flex items-center gap-2">

            <Settings2
              size={16}
              strokeWidth={1.7}
              className="text-muted"
              aria-hidden="true"
            />

            <span className="text-xs font-medium">
              Export settings
            </span>

          </div>

          <ChevronDown
            size={16}
            className={`text-muted transition-transform ${
              advancedOpen ? "rotate-180" : ""
            }`}
            aria-hidden="true"
          />

        </button>

        {advancedOpen && (

          <fieldset
            id="export-settings-content"
            disabled={busy !== null}
            className="space-y-6 border-t border-border p-5"
          >

            {/* Settings header */}

            <div className="flex items-center justify-between gap-3">

              <p className="text-xs text-muted">

                Customize the exported image.

              </p>

              <button
                type="button"
                className="text-xs font-medium text-primary hover:underline"
                onClick={resetOptions}
              >

                Reset defaults

              </button>

            </div>

            <div className="grid gap-6 sm:grid-cols-2">

              {/* Background selection */}

              <div className="control-group">

                <label
                  htmlFor="export-background"
                  className="control-label"
                >
                  Background
                </label>

                <select
                  id="export-background"
                  value={options.background}
                  onChange={(event) =>
                    updateOption(
                      "background",
                      event.target.value as ExportBackground
                    )
                  }
                  className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm"
                >

                  <option
                    value="transparent"
                    disabled={
                      options.format === "jpg"
                    }
                  >
                    Transparent
                  </option>

                  <option value="white">
                    White
                  </option>

                  <option value="custom">
                    Custom colour
                  </option>

                </select>

                {options.background === "custom" && (

                  <div className="mt-2 flex items-center gap-3">

                    <input
                      type="color"
                      value={options.backgroundColor}
                      aria-label="Background colour"
                      onChange={(event) =>
                        updateOption(
                          "backgroundColor",
                          event.target.value
                        )
                      }
                      className="h-9 w-12 rounded-md border border-border bg-white p-1"
                    />

                    <span className="text-xs uppercase text-muted">

                      {options.backgroundColor}

                    </span>

                  </div>

                )}

                {options.format === "jpg" && (

                  <p className="text-[11px] text-muted">

                    JPG does not support transparency.

                  </p>

                )}

              </div>

              {/* Output resolution */}

              <div className="control-group">

                <span className="control-label">

                  {options.format === "svg"
                    ? "Default display size"
                    : "Output resolution"}

                </span>

                <div
                  className="grid grid-cols-4 gap-2"
                  role="group"
                  aria-label="Export resolution"
                >

                  {SCALES.map((scale) => (

                    <button
                      key={scale}
                      type="button"
                      aria-pressed={
                        options.scale === scale
                      }
                      onClick={() =>
                        updateOption(
                          "scale",
                          scale
                        )
                      }
                      className={`rounded-lg border px-2 py-2.5 text-xs font-medium transition-colors ${
                        options.scale === scale
                          ? "border-primary bg-primary-light text-primary"
                          : "border-border bg-surface hover:bg-surface-hover"
                      }`}
                    >

                      {scale}×

                    </button>

                  ))}

                </div>

                <p className="text-[11px] text-muted">

                  {options.format === "svg"
                    ? "Vector graphics remain scalable at any resolution."
                    : "Higher resolution provides sharper image edges."}

                </p>

              </div>

              {/* Filename */}

              <div className="control-group">

                <label
                  htmlFor="export-filename"
                  className="control-label"
                >

                  File name

                </label>

                <div className="flex items-center overflow-hidden rounded-lg border border-border">

                  <input
                    id="export-filename"
                    type="text"
                    maxLength={100}
                    value={options.filename}
                    onChange={(event) =>
                      updateOption(
                        "filename",
                        event.target.value
                      )
                    }
                    className="min-w-0 flex-1 bg-surface px-3 py-2 text-sm"
                  />

                  <span className="border-l border-border bg-surface-muted px-3 py-2 text-xs text-muted">

                    .{options.format}

                  </span>

                </div>

              </div>

              {/* Padding */}

              <div className="control-group">

                <label
                  htmlFor="export-padding"
                  className="control-label"
                >

                  Crop padding

                  <span className="control-value">

                    {options.padding} px

                  </span>

                </label>

                <input
                  id="export-padding"
                  type="range"
                  min={0}
                  max={100}
                  step={1}
                  disabled={!options.autoCrop}
                  value={options.padding}
                  onChange={(event) =>
                    updateOption(
                      "padding",
                      Number(event.target.value)
                    )
                  }
                />

                <p className="text-[11px] text-muted">

                  Add space around the signature before export.

                </p>

              </div>

            </div>

            {/* Automatic cropping */}

            <label className="flex cursor-pointer items-start gap-3 rounded-lg border border-border p-4">

              <input
                type="checkbox"
                checked={options.autoCrop}
                onChange={(event) =>
                  updateOption(
                    "autoCrop",
                    event.target.checked
                  )
                }
                className="mt-1 h-4 w-4 accent-primary"
              />

              <span>

                <span className="block text-sm font-medium">

                  Automatically crop signature

                </span>

                <span className="mt-1 block text-xs text-muted">

                  Remove unused canvas space and export only the signature area.

                </span>

              </span>

            </label>

            {/* JPG quality */}

            {options.format === "jpg" && (

              <div className="control-group">

                <label
                  htmlFor="export-quality"
                  className="control-label"
                >

                  JPG quality

                  <span className="control-value">

                    {Math.round(
                      options.quality * 100
                    )}%

                  </span>

                </label>

                <input
                  id="export-quality"
                  type="range"
                  min={0.5}
                  max={1}
                  step={0.01}
                  value={options.quality}
                  onChange={(event) =>
                    updateOption(
                      "quality",
                      Number(event.target.value)
                    )
                  }
                />

              </div>

            )}

          </fieldset>

        )}

      </div>

      {/* Privacy notice */}

      <div className="flex items-center justify-center gap-2 border-t border-border bg-surface-hover px-4 py-3 text-[11px] text-muted">

        <ShieldCheck
          size={14}
          strokeWidth={1.7}
          className="shrink-0 text-success"
          aria-hidden="true"
        />

        Images are generated locally in your browser.

      </div>

    </section>
  );
}

