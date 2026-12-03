
"use client";

import {
  useState,
  useMemo,
  useCallback,
} from "react";

import {
  PenLine,
  Type,
  Upload,
  Smartphone,
  ShieldCheck,
  CheckCircle2,
  Settings2,
} from "lucide-react";

import SignatureCanvas from "@/components/signature-canvas";
import RefinementControls from "@/components/refinement-controls";
import ExportPanel from "@/components/export-panel";
import DocumentPreview from "@/components/document-preview";

import type {
  SignatureStroke,
  SignatureSettings,
  SignatureDocument,
  SignatureHistory,
  ExportOptions,
  EditorMode,
} from "@/types/signature";

import {
  DEFAULT_SIGNATURE_SETTINGS,
  DEFAULT_CANVAS_DIMENSIONS,
  DEFAULT_EXPORT_OPTIONS,
} from "@/types/signature";

// ========================================
// 1. Editor modes
// ========================================

const EDITOR_MODES = [
  {
    value: "draw" as EditorMode,
    label: "Draw",
    icon: PenLine,
    available: true,
  },
  {
    value: "type" as EditorMode,
    label: "Type",
    icon: Type,
    available: false,
  },
  {
    value: "upload" as EditorMode,
    label: "Upload",
    icon: Upload,
    available: false,
  },
  {
    value: "phone" as EditorMode,
    label: "Use phone",
    icon: Smartphone,
    available: false,
  },
];

// ========================================
// 2. History configuration
// ========================================

const MAX_HISTORY_LENGTH = 100;

const INITIAL_HISTORY: SignatureHistory = {
  past: [],
  present: [],
  future: [],
};

// ========================================
// 3. Main signature editor
// ========================================

export default function SignatureEditor() {

  // Drawing and history state

  const [history, setHistory] =
    useState<SignatureHistory>(INITIAL_HISTORY);

  // Signature appearance

  const [settings, setSettings] =
    useState<SignatureSettings>({
      ...DEFAULT_SIGNATURE_SETTINGS,
    });

  // Export configuration

  const [exportOptions, setExportOptions] =
    useState<ExportOptions>({
      ...DEFAULT_EXPORT_OPTIONS,
    });

  // Interface settings

  const [showBaseline, setShowBaseline] =
    useState(true);

  const [showDocumentPreview, setShowDocumentPreview] =
    useState(false);

  const dimensions = DEFAULT_CANVAS_DIMENSIONS;

  const strokes = history.present;

  const canUndo = history.past.length > 0;

  const canRedo = history.future.length > 0;

  const hasSignature = strokes.some(
    (stroke) => stroke.points.length > 0
  );

  // ========================================
  // 4. Construct signature document
  // ========================================

  const signatureDocument =
    useMemo<SignatureDocument>(
      () => ({
        strokes,
        settings,
        dimensions,
      }),
      [strokes, settings, dimensions]
    );

  // ========================================
  // 5. Add completed stroke
  // ========================================

  const handleStrokeComplete = useCallback(
    (stroke: SignatureStroke) => {

      if (stroke.points.length === 0) {
        return;
      }

      setHistory((previous) => ({
        past: [
          ...previous.past,
          previous.present,
        ].slice(-MAX_HISTORY_LENGTH),

        present: [
          ...previous.present,
          stroke,
        ],

        // A new edit invalidates redo history.
        future: [],
      }));

    },
    []
  );

  // ========================================
  // 6. Undo
  // ========================================

  const handleUndo = useCallback(() => {

    setHistory((previous) => {

      if (previous.past.length === 0) {
        return previous;
      }

      const lastSnapshot =
        previous.past[
          previous.past.length - 1
        ];

      return {
        past: previous.past.slice(0, -1),

        present: lastSnapshot,

        future: [
          previous.present,
          ...previous.future,
        ],
      };

    });

  }, []);

  // ========================================
  // 7. Redo
  // ========================================

  const handleRedo = useCallback(() => {

    setHistory((previous) => {

      if (previous.future.length === 0) {
        return previous;
      }

      const nextSnapshot = previous.future[0];

      return {
        past: [
          ...previous.past,
          previous.present,
        ].slice(-MAX_HISTORY_LENGTH),

        present: nextSnapshot,

        future: previous.future.slice(1),
      };

    });

  }, []);

  // ========================================
  // 8. Clear signature
  // ========================================

  const handleClear = useCallback(() => {

    setHistory((previous) => {

      if (previous.present.length === 0) {
        return previous;
      }

      return {
        past: [
          ...previous.past,
          previous.present,
        ].slice(-MAX_HISTORY_LENGTH),

        present: [],

        future: [],
      };

    });

  }, []);

  // ========================================
  // 9. Keyboard shortcuts
  // ========================================

  function handleKeyboardShortcuts(
    event: React.KeyboardEvent<HTMLElement>
  ) {

    const target = event.target as HTMLElement;

    // Do not intercept shortcuts inside form fields.

    if (
      target.closest(
        "input, textarea, select, [contenteditable='true']"
      )
    ) {
      return;
    }

    const modifier =
      event.ctrlKey || event.metaKey;

    if (!modifier || event.altKey) {
      return;
    }

    const key = event.key.toLowerCase();

    if (key === "z" && !event.shiftKey) {
      event.preventDefault();
      handleUndo();
      return;
    }

    if (
      (key === "z" && event.shiftKey) ||
      key === "y"
    ) {
      event.preventDefault();
      handleRedo();
    }
  }

  // ========================================
  // 10. Editor interface
  // ========================================

  return (
    <section
      id="signature-maker"
      aria-label="Online signature maker"
      onKeyDown={handleKeyboardShortcuts}
      className="scroll-mt-6 space-y-5"
    >

      {/* Editor mode navigation */}

      <div className="panel">

        <div className="flex flex-wrap items-center justify-between gap-4 p-3">

          <div
            className="flex flex-wrap items-center gap-1"
            role="group"
            aria-label="Signature creation method"
          >

            {EDITOR_MODES.map((mode) => {

              const Icon = mode.icon;

              const active =
                mode.value === "draw";

              return (
                <button
                  key={mode.value}
                  type="button"
                  disabled={!mode.available}
                  aria-pressed={active}
                  title={
                    mode.available
                      ? mode.label
                      : `${mode.label} — Coming soon`
                  }
                  className={`flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium ${
                    active
                      ? "bg-primary-light text-primary"
                      : "text-muted"
                  }`}
                >

                  <Icon size={16} />

                  {mode.label}

                  {!mode.available && (
                    <span className="hidden text-[9px] uppercase tracking-wide sm:inline">
                      Soon
                    </span>
                  )}

                </button>
              );

            })}

          </div>

          <div className="hidden items-center gap-2 px-2 text-xs text-muted lg:flex">

            <ShieldCheck
              size={15}
              className="text-success"
            />

            Local processing

          </div>

        </div>

      </div>

      {/* Main workspace */}

      <div className="grid min-w-0 grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,1fr)_320px]">

        {/* Main drawing workspace */}

        <div className="min-w-0 space-y-5">

          <SignatureCanvas
            strokes={strokes}
            settings={settings}
            dimensions={dimensions}
            onStrokeComplete={handleStrokeComplete}
            onUndo={handleUndo}
            onRedo={handleRedo}
            onClear={handleClear}
            canUndo={canUndo}
            canRedo={canRedo}
            showBaseline={showBaseline}
          />

          {/* Canvas display settings */}

          <div className="panel">

            <div className="flex flex-wrap items-center justify-between gap-4 px-5 py-3">

              <div className="flex items-center gap-2 text-sm font-medium">

                <Settings2
                  size={16}
                  className="text-muted"
                />

                Canvas settings

              </div>

              <label className="flex cursor-pointer items-center gap-2 text-xs text-muted">

                <input
                  type="checkbox"
                  checked={showBaseline}
                  onChange={(event) =>
                    setShowBaseline(
                      event.target.checked
                    )
                  }
                  className="h-4 w-4 accent-primary"
                />

                Show writing guideline

              </label>

            </div>

          </div>

          {/* Refinement tools */}

          <RefinementControls
            settings={settings}
            onChange={setSettings}
          />

          {/* Document preview toggle */}

          <div className="panel">

            <button
              type="button"
              aria-expanded={showDocumentPreview}
              aria-controls="document-preview-section"
              onClick={() =>
                setShowDocumentPreview(
                  (previous) => !previous
                )
              }
              className="flex w-full items-center justify-between gap-4 p-5 text-left"
            >

              <div>

                <h2 className="panel-title">
                  Preview on a document
                </h2>

                <p className="mt-1 text-xs text-muted">
                  See your signature on a letter,
                  contract or application form.
                </p>

              </div>

              <span className="shrink-0 text-xs font-medium text-primary">
                {showDocumentPreview
                  ? "Hide preview"
                  : "Show preview"}
              </span>

            </button>

          </div>

          {showDocumentPreview && (
            <div id="document-preview-section">

              <DocumentPreview
                document={signatureDocument}
              />

            </div>
          )}

        </div>

        {/* Export sidebar */}

        <aside className="min-w-0 space-y-4 lg:sticky lg:top-6">

          <ExportPanel
            document={signatureDocument}
            options={exportOptions}
            onChange={setExportOptions}
          />

          {/* Signature readiness */}

          <div className="rounded-lg border border-border bg-surface p-4">

            <div className="flex items-start gap-3">

              <CheckCircle2
                size={18}
                className={`mt-0.5 shrink-0 ${
                  hasSignature
                    ? "text-success"
                    : "text-muted"
                }`}
              />

              <div>

                <p className="text-sm font-medium">
                  {hasSignature
                    ? "Signature ready"
                    : "Create your signature"}
                </p>

                <p className="mt-1 text-xs leading-relaxed text-muted">
                  {hasSignature
                    ? "Refine your signature or download it using the export settings above."
                    : "Draw your signature in the canvas to enable image downloads."}
                </p>

              </div>

            </div>

          </div>

        </aside>

      </div>

      {/* Privacy information */}

      <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 py-3 text-xs text-muted">

        <span className="flex items-center gap-2">

          <ShieldCheck
            size={15}
            className="text-success"
          />

          Your signature stays in your browser

        </span>

        <span>No account required</span>

        <span>No watermarks</span>

        <span>Free downloads</span>

      </div>

      {/* Keyboard shortcut reference */}

      <div className="hidden items-center justify-center gap-5 text-[11px] text-muted md:flex">

        <span>
          Undo: Ctrl/Cmd + Z
        </span>

        <span>
          Redo: Ctrl/Cmd + Shift + Z
        </span>

      </div>

    </section>
  );
}

