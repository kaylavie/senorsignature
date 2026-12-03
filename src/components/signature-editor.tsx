
"use client";

import {
  useState,
  useMemo,
  useCallback,
} from "react";

import type {
  KeyboardEvent,
} from "react";

import {
  FileText,
  ChevronDown,
  ShieldCheck,
  Zap,
  UserRound,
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
} from "@/types/signature";

import {
  DEFAULT_SIGNATURE_SETTINGS,
  DEFAULT_EXPORT_OPTIONS,
  DEFAULT_CANVAS_DIMENSIONS,
} from "@/types/signature";

// ========================================
// 1. Editor configuration
// ========================================

const MAX_HISTORY = 100;

// ========================================
// 2. Initial history
// ========================================

function createInitialHistory(): SignatureHistory {

  return {
    past: [],
    present: [],
    future: [],
  };

}

// ========================================
// 3. Commit a history snapshot
// ========================================

function commitHistory(
  history: SignatureHistory,
  strokes: SignatureStroke[]
): SignatureHistory {

  return {
    past: [
      ...history.past,
      history.present,
    ].slice(-MAX_HISTORY),

    present: strokes,

    future: [],
  };

}

// ========================================
// 4. Main editor component
// ========================================

export default function SignatureEditor() {

  // ========================================
  // 5. Signature state
  // ========================================

  const [history, setHistory] =
    useState<SignatureHistory>(
      createInitialHistory
    );

  const [settings, setSettings] =
    useState<SignatureSettings>({
      ...DEFAULT_SIGNATURE_SETTINGS,
    });

  const [exportOptions, setExportOptions] =
    useState<ExportOptions>({
      ...DEFAULT_EXPORT_OPTIONS,
    });

  // ========================================
  // 6. Interface state
  // ========================================

  const [showBaseline, setShowBaseline] =
    useState(true);

  const [refinementOpen, setRefinementOpen] =
    useState(false);

  const [documentPreviewOpen, setDocumentPreviewOpen] =
    useState(false);

  // ========================================
  // 7. Derived state
  // ========================================

  const strokes = history.present;

  const canUndo = history.past.length > 0;

  const canRedo = history.future.length > 0;

  const signatureDocument =
    useMemo<SignatureDocument>(
      () => ({
        strokes,
        settings,
        dimensions: DEFAULT_CANVAS_DIMENSIONS,
      }),

      [strokes, settings]
    );

  // ========================================
  // 8. Add a completed stroke
  // ========================================

  const handleStrokeComplete = useCallback(
    (stroke: SignatureStroke) => {

      if (stroke.points.length === 0) {
        return;
      }

      setHistory((previous) =>
        commitHistory(
          previous,
          [
            ...previous.present,
            stroke,
          ]
        )
      );

    },
    []
  );

  // ========================================
  // 9. Undo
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
  // 10. Redo
  // ========================================

  const handleRedo = useCallback(() => {

    setHistory((previous) => {

      if (previous.future.length === 0) {
        return previous;
      }

      const nextSnapshot =
        previous.future[0];

      return {
        past: [
          ...previous.past,
          previous.present,
        ].slice(-MAX_HISTORY),

        present: nextSnapshot,

        future: previous.future.slice(1),
      };

    });

  }, []);

  // ========================================
  // 11. Clear signature
  // ========================================

  const handleClear = useCallback(() => {

    setHistory((previous) => {

      if (previous.present.length === 0) {
        return previous;
      }

      // Clearing is recorded in history.
      // The user can undo this action.

      return commitHistory(
        previous,
        []
      );

    });

  }, []);

  // ========================================
  // 12. Update appearance settings
  // ========================================

  const handleSettingsChange = useCallback(
    (nextSettings: SignatureSettings) => {

      setSettings(nextSettings);

    },
    []
  );

  // ========================================
  // 13. Update export settings
  // ========================================

  const handleExportOptionsChange = useCallback(
    (nextOptions: ExportOptions) => {

      setExportOptions(nextOptions);

    },
    []
  );

  // ========================================
  // 14. Toggle interface panels
  // ========================================

  const handleToggleBaseline = useCallback(
    () => {

      setShowBaseline(
        (previous) => !previous
      );

    },
    []
  );

  const handleToggleRefinement = useCallback(
    () => {

      setRefinementOpen(
        (previous) => !previous
      );

    },
    []
  );

  const handleToggleDocumentPreview =
    useCallback(() => {

      setDocumentPreviewOpen(
        (previous) => !previous
      );

    }, []);

  // ========================================
  // 15. Keyboard shortcuts
  // ========================================

  function handleKeyboardShortcuts(
    event: KeyboardEvent<HTMLElement>
  ) {

    const target = event.target;

    // Do not intercept native keyboard
    // shortcuts inside editable fields.

    if (
      target instanceof HTMLElement &&
      target.closest(
        "input, textarea, select, [contenteditable]:not([contenteditable='false'])"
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

    // Ctrl/Cmd + Z

    if (key === "z" && !event.shiftKey) {

      event.preventDefault();

      handleUndo();

      return;
    }

    // Ctrl/Cmd + Shift + Z
    // Ctrl/Cmd + Y

    if (
      (key === "z" && event.shiftKey) ||
      key === "y"
    ) {

      event.preventDefault();

      handleRedo();

    }

  }

  // ========================================
  // 16. Editor workspace
  // ========================================

  return (
    <section
      id="signature-maker"
      aria-label="Online signature maker"
      className="editor-container"
      onKeyDown={handleKeyboardShortcuts}
    >

      <div className="editor-workspace">

        {/* ========================================
            A. DRAWING CANVAS
            ======================================== */}

        <SignatureCanvas

          strokes={strokes}

          settings={settings}

          dimensions={DEFAULT_CANVAS_DIMENSIONS}

          onStrokeComplete={
            handleStrokeComplete
          }

          onUndo={handleUndo}

          onRedo={handleRedo}

          onClear={handleClear}

          canUndo={canUndo}

          canRedo={canRedo}

          showBaseline={showBaseline}

          onSettingsChange={
            handleSettingsChange
          }

          onToggleBaseline={
            handleToggleBaseline
          }

          onToggleRefinement={
            handleToggleRefinement
          }

        />

        {/* ========================================
            B. SIGNATURE REFINEMENT
            ======================================== */}

        <RefinementControls

          settings={settings}

          onChange={handleSettingsChange}

          open={refinementOpen}

          onToggle={
            handleToggleRefinement
          }

        />

        {/* ========================================
            C. EXPORT WORKSPACE
            ======================================== */}

        <ExportPanel

          document={signatureDocument}

          options={exportOptions}

          onChange={
            handleExportOptionsChange
          }

        />

        {/* ========================================
            D. DOCUMENT PREVIEW
            ======================================== */}

        <section
          className="disclosure"
          aria-label="Signature document preview"
        >

          <button
            type="button"
            className="disclosure-trigger"

            aria-expanded={
              documentPreviewOpen
            }

            aria-controls="document-preview-content"

            onClick={
              handleToggleDocumentPreview
            }
          >

            <span className="flex items-center gap-3">

              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary-light text-primary">

                <FileText
                  size={17}
                  strokeWidth={1.7}
                  aria-hidden="true"
                />

              </span>

              <span>

                <span className="block disclosure-title">
                  Document preview
                </span>

                <span className="block disclosure-description">

                  See how your signature looks
                  on letters, contracts and forms.

                </span>

              </span>

            </span>

            <ChevronDown
              size={17}

              className={`shrink-0 text-muted transition-transform ${
                documentPreviewOpen
                  ? "rotate-180"
                  : ""
              }`}

              aria-hidden="true"
            />

          </button>

          {documentPreviewOpen && (

            <div
              id="document-preview-content"
              className="disclosure-content"
            >

              <DocumentPreview
                document={signatureDocument}
              />

            </div>

          )}

        </section>

        {/* ========================================
            E. PRODUCT TRUST INDICATORS
            ======================================== */}

        <div className="privacy-strip">

          <span>

            <ShieldCheck
              size={14}
              strokeWidth={1.7}
              className="text-success"
              aria-hidden="true"
            />

            Processed in your browser

          </span>

          <span>

            <UserRound
              size={14}
              strokeWidth={1.7}
              aria-hidden="true"
            />

            No account required

          </span>

          <span>

            <Zap
              size={14}
              strokeWidth={1.7}
              aria-hidden="true"
            />

            Free to use

          </span>

        </div>

        {/* Keyboard shortcut information */}

        <p className="hidden text-center text-[10px] text-muted sm:block">

          Keyboard shortcuts: Ctrl/Cmd + Z to undo,
          Ctrl/Cmd + Shift + Z to redo.

        </p>

      </div>

    </section>
  );
}

