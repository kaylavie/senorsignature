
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
} from "lucide-react";

import type {
  SignatureDocument,
  ExportOptions,
  ExportFormat,
  ExportBackground,
  ExportScale,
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
// 2. Export format configuration
// ========================================

const FORMATS: {
  value: ExportFormat;
  label: string;
  description: string;
}[] = [
  {
    value: "png",
    label: "PNG",
    description: "Best for Word, PDFs and transparent backgrounds.",
  },
  {
    value: "svg",
    label: "SVG",
    description: "Scalable vector image without quality loss.",
  },
  {
    value: "jpg",
    label: "JPG",
    description: "Widely compatible image with a solid background.",
  },
];

const SCALES: ExportScale[] = [1, 2, 3, 4];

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

  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const [advancedOpen, setAdvancedOpen] =
    useState(false);

  const hasSignature = document.strokes.some(
    (stroke) => stroke.points.length > 0
  );

  // ========================================
  // 4. Generate live preview
  // ========================================

  const previewUrl = useMemo(
    () =>
      hasSignature
        ? createSignaturePreviewUrl(
            document,
            options
          )
        : null,
    [document, options, hasSignature]
  );

  const dimensions = useMemo(
    () =>
      getExportDimensions(
        document,
        options
      ),
    [document, options]
  );

  // ========================================
  // 5. Update export options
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

  function changeFormat(format: ExportFormat) {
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
          "Your signature download has started.",
      });
    } catch (error) {
      setFeedback({
        type: "error",
        message:
          error instanceof Error
            ? error.message
            : "Unable to download signature.",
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
          "Signature copied as PNG. Paste it into your document.",
      });
    } catch (error) {
      setFeedback({
        type: "error",
        message:
          error instanceof Error
            ? error.message
            : "Unable to copy signature. Try downloading instead.",
      });
    } finally {
      setBusy(null);
    }
  }

  // ========================================
  // 8. Component interface
  // ========================================

  return (
    <section
      className="panel"
      aria-label="Signature export controls"
    >

      {/* Panel heading */}

      <div className="panel-header">

        <div className="flex items-center gap-2">

          <ImageDown
            size={17}
            className="text-primary"
          />

          <h2 className="panel-title">
            Export signature
          </h2>

        </div>

        <span className="text-xs text-muted">
          {options.format.toUpperCase()}
        </span>

      </div>

      <div className="panel-body space-y-5">

        {/* Live export preview */}

        <div className="control-group">

          <div className="control-label">
            Preview

            <span className="control-value">
              {hasSignature
                ? `${dimensions.pixelWidth} × ${dimensions.pixelHeight}`
                : "No signature"}
            </span>
          </div>

          <div
            className={`export-preview ${
              options.background === "transparent"
                ? "transparent-background"
                : ""
            }`}
            style={{
              backgroundColor:
                options.background === "custom"
                  ? options.backgroundColor
                  : undefined,
            }}
          >

            {previewUrl ? (

              /* Locally generated SVG data URL. */
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={previewUrl}
                alt="Preview of your exported signature"
                draggable={false}
              />

            ) : (
              <div className="flex flex-col items-center gap-2 text-muted">

                <ImageDown
                  size={26}
                  strokeWidth={1.3}
                />

                <span className="text-xs">
                  Your signature will appear here
                </span>

              </div>
            )}

          </div>

        </div>

        {/* Image format */}

        <div className="control-group">

          <span className="control-label">
            Image format
          </span>

          <div
            className="grid grid-cols-3 gap-2"
            role="group"
            aria-label="Image format"
          >

            {FORMATS.map((format) => (
              <button
                key={format.value}
                type="button"
                aria-pressed={
                  options.format === format.value
                }
                onClick={() =>
                  changeFormat(format.value)
                }
                className={`rounded-lg border px-3 py-2.5 text-sm font-medium transition-colors ${
                  options.format === format.value
                    ? "border-primary bg-primary-light text-primary"
                    : "border-border bg-surface hover:bg-surface-muted"
                }`}
              >
                {format.label}
              </button>
            ))}

          </div>

          <p className="text-xs text-muted">
            {
              FORMATS.find(
                (format) =>
                  format.value === options.format
              )?.description
            }
          </p>

        </div>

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
            className="w-full rounded-lg border border-border bg-surface px-3 py-2.5 text-sm"
          >
            <option
              value="transparent"
              disabled={options.format === "jpg"}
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
            <div className="flex items-center gap-3">

              <input
                type="color"
                value={options.backgroundColor}
                aria-label="Export background colour"
                onChange={(event) =>
                  updateOption(
                    "backgroundColor",
                    event.target.value
                  )
                }
                className="h-9 w-12 cursor-pointer rounded-md border border-border p-1"
              />

              <span className="text-xs uppercase text-muted">
                {options.backgroundColor}
              </span>

            </div>
          )}

        </div>

        {/* Export resolution */}

        <div className="control-group">

          <span className="control-label">
            {options.format === "svg"
              ? "Default display size"
              : "Image resolution"}
          </span>

          <div
            className="grid grid-cols-4 gap-2"
            role="group"
            aria-label="Export scale"
          >

            {SCALES.map((scale) => (
              <button
                key={scale}
                type="button"
                aria-pressed={
                  options.scale === scale
                }
                onClick={() =>
                  updateOption("scale", scale)
                }
                className={`rounded-lg border px-2 py-2 text-sm font-medium transition-colors ${
                  options.scale === scale
                    ? "border-primary bg-primary-light text-primary"
                    : "border-border bg-surface hover:bg-surface-muted"
                }`}
              >
                {scale}×
              </button>
            ))}

          </div>

          <p className="text-xs text-muted">
            {options.format === "svg"
              ? "SVG remains scalable at any resolution."
              : "Use 3× or 4× for sharper document images."}
          </p>

        </div>

        {/* Automatic cropping */}

        <label className="flex cursor-pointer items-start gap-3 rounded-lg border border-border p-3">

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
              Remove unnecessary space around the ink.
            </span>
          </span>

        </label>

        {/* Advanced export settings */}

        <div className="border-t border-border pt-4">

          <button
            type="button"
            aria-expanded={advancedOpen}
            aria-controls="advanced-export"
            onClick={() =>
              setAdvancedOpen(!advancedOpen)
            }
            className="flex w-full items-center justify-between text-sm font-medium"
          >
            Advanced export settings

            <ChevronDown
              size={16}
              className={`text-muted transition-transform ${
                advancedOpen ? "rotate-180" : ""
              }`}
            />

          </button>

          {advancedOpen && (
            <div
              id="advanced-export"
              className="mt-4 space-y-5"
            >

              {/* File name */}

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

              {/* Crop padding */}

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
                  step={5}
                  disabled={!options.autoCrop}
                  value={options.padding}
                  onChange={(event) =>
                    updateOption(
                      "padding",
                      Number(event.target.value)
                    )
                  }
                />

              </div>

              {/* JPG quality */}

              {options.format === "jpg" && (
                <div className="control-group">

                  <label
                    htmlFor="export-quality"
                    className="control-label"
                  >
                    JPG quality

                    <span className="control-value">
                      {Math.round(options.quality * 100)}%
                    </span>
                  </label>

                  <input
                    id="export-quality"
                    type="range"
                    min={0.5}
                    max={1}
                    step={0.05}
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

            </div>
          )}

        </div>

        {/* Export actions */}

        <div className="space-y-2">

          <button
            type="button"
            disabled={!hasSignature || busy !== null}
            onClick={handleDownload}
            className="btn btn-primary w-full"
          >

            {busy === "download" ? (
              <LoaderCircle
                size={17}
                className="animate-spin"
              />
            ) : (
              <Download size={17} />
            )}

            {busy === "download"
              ? "Preparing image..."
              : `Download ${options.format.toUpperCase()}`}

          </button>

          <button
            type="button"
            disabled={!hasSignature || busy !== null}
            onClick={handleCopy}
            className="btn btn-secondary w-full"
          >

            {busy === "copy" ? (
              <LoaderCircle
                size={17}
                className="animate-spin"
              />
            ) : (
              <Copy size={17} />
            )}

            {busy === "copy"
              ? "Copying..."
              : "Copy image to clipboard"}

          </button>

          <p className="text-center text-xs text-muted">
            Clipboard images are copied as PNG.
          </p>

        </div>

        {/* Success and error feedback */}

        {feedback && (
          <div
            role={
              feedback.type === "error"
                ? "alert"
                : "status"
            }
            className={`flex items-start gap-2 rounded-lg border p-3 text-xs ${
              feedback.type === "success"
                ? "border-success/20 bg-success/5 text-success"
                : "border-error/20 bg-error/5 text-error"
            }`}
          >

            {feedback.type === "success" ? (
              <Check
                size={16}
                className="shrink-0"
              />
            ) : (
              <AlertCircle
                size={16}
                className="shrink-0"
              />
            )}

            <span>
              {feedback.message}
            </span>

          </div>
        )}

      </div>

    </section>
  );
}

