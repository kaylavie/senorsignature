
"use client";

import { useState, useMemo } from "react";

import {
  FileText,
  FileCheck,
  Mail,
  ClipboardList,
  Eye,
} from "lucide-react";

import type {
  SignatureDocument,
  ExportOptions,
} from "@/types/signature";

import {
  DEFAULT_EXPORT_OPTIONS,
} from "@/types/signature";

import {
  createSignaturePreviewUrl,
} from "@/lib/signature-export";

// ========================================
// 1. Component properties
// ========================================

interface DocumentPreviewProps {
  document: SignatureDocument;
}

type DocumentType =
  | "letter"
  | "contract"
  | "form";

// ========================================
// 2. Document templates
// ========================================

const DOCUMENT_TYPES = [
  {
    value: "letter" as const,
    label: "Letter",
    icon: Mail,
  },
  {
    value: "contract" as const,
    label: "Contract",
    icon: FileCheck,
  },
  {
    value: "form" as const,
    label: "Form",
    icon: ClipboardList,
  },
];

// ========================================
// 3. Reusable signature field
// ========================================

interface SignatureFieldProps {
  previewUrl: string | null;
  size: number;
  label?: string;
}

function SignatureField({
  previewUrl,
  size,
  label = "Signature",
}: SignatureFieldProps) {
  return (
    <div className="min-w-0">

      <div className="document-signature-line relative flex items-end justify-start pb-1">

        {previewUrl ? (
          <div
            className="flex max-w-full items-end"
            style={{
              width: `${size}px`,
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={previewUrl}
              alt="Your signature on the sample document"
              className="block max-h-24 w-full object-contain object-left-bottom"
              draggable={false}
            />
          </div>
        ) : (
          <span className="pb-2 text-[10px] italic text-gray-400">
            Your signature here
          </span>
        )}

      </div>

      <div className="document-signature-caption">
        {label}
      </div>

    </div>
  );
}

// ========================================
// 4. Letter template
// ========================================

function LetterPreview({
  previewUrl,
  size,
}: SignatureFieldProps) {
  return (
    <div className="space-y-4 text-xs leading-relaxed">

      <div className="border-b border-gray-300 pb-3">

        <div className="text-base font-semibold">
          Sample Company
        </div>

        <div className="mt-1 text-[10px] text-gray-500">
          Correspondence Department
        </div>

      </div>

      <p className="text-[10px] text-gray-500">
        Date: __________________
      </p>

      <p>Dear Recipient,</p>

      <p>
        Please accept this letter as confirmation
        of the information previously provided.
      </p>

      <p>
        Thank you for your time and consideration.
      </p>

      <div className="pt-2">

        <p>Sincerely,</p>

        <div className="mt-2 max-w-64">

          <SignatureField
            previewUrl={previewUrl}
            size={size}
          />

        </div>

        <p className="mt-2 font-medium">
          Your Name
        </p>

      </div>

    </div>
  );
}

// ========================================
// 5. Contract template
// ========================================

function ContractPreview({
  previewUrl,
  size,
}: SignatureFieldProps) {
  return (
    <div className="space-y-4 text-xs leading-relaxed">

      <div className="border-b border-gray-300 pb-3 text-center">

        <div className="text-base font-semibold uppercase tracking-wide">
          Service Agreement
        </div>

        <div className="mt-1 text-[10px] text-gray-500">
          Sample document
        </div>

      </div>

      <p>
        This agreement outlines the general terms
        and conditions between the participating
        parties.
      </p>

      <div>
        <p className="font-semibold">
          1. Scope of Agreement
        </p>

        <p className="mt-1">
          The parties acknowledge the responsibilities
          described in this document.
        </p>
      </div>

      <div>
        <p className="font-semibold">
          2. Acknowledgement
        </p>

        <p className="mt-1">
          The undersigned confirms acknowledgement
          of the information presented above.
        </p>
      </div>

      <div className="grid grid-cols-[minmax(0,2fr)_minmax(0,1fr)] gap-5 pt-4">

        <SignatureField
          previewUrl={previewUrl}
          size={size}
          label="Authorized signature"
        />

        <div className="flex flex-col justify-end">

          <div className="document-signature-line" />

          <div className="document-signature-caption">
            Date
          </div>

        </div>

      </div>

    </div>
  );
}

// ========================================
// 6. Form template
// ========================================

function FormPreview({
  previewUrl,
  size,
}: SignatureFieldProps) {
  return (
    <div className="space-y-4 text-xs leading-relaxed">

      <div className="border-b border-gray-300 pb-3">

        <div className="text-base font-semibold">
          Personal Information Form
        </div>

        <p className="mt-1 text-[10px] text-gray-500">
          Please complete the fields below.
        </p>

      </div>

      {[
        "Full name",
        "Email address",
        "Telephone number",
        "Address",
      ].map((field) => (
        <div key={field}>

          <div className="mb-1 text-[10px] font-semibold">
            {field}
          </div>

          <div className="h-6 border border-gray-300" />

        </div>
      ))}

      <div className="flex items-start gap-2">

        <div className="mt-0.5 h-3 w-3 shrink-0 border border-gray-400" />

        <p className="text-[10px]">
          I confirm that the information provided
          is accurate.
        </p>

      </div>

      <div className="grid grid-cols-[minmax(0,2fr)_minmax(0,1fr)] gap-5">

        <SignatureField
          previewUrl={previewUrl}
          size={size}
          label="Applicant signature"
        />

        <div className="flex flex-col justify-end">

          <div className="document-signature-line" />

          <div className="document-signature-caption">
            Date
          </div>

        </div>

      </div>

    </div>
  );
}

// ========================================
// 7. Main document preview component
// ========================================

export default function DocumentPreview({
  document,
}: DocumentPreviewProps) {

  const [documentType, setDocumentType] =
    useState<DocumentType>("letter");

  const [signatureSize, setSignatureSize] =
    useState(180);

  const hasSignature = document.strokes.some(
    (stroke) => stroke.points.length > 0
  );

  // The document preview always uses a transparent,
  // automatically cropped signature.

  const previewUrl = useMemo(() => {
    if (!hasSignature) {
      return null;
    }

    const previewOptions: ExportOptions = {
      ...DEFAULT_EXPORT_OPTIONS,
      format: "svg",
      background: "transparent",
      autoCrop: true,
      padding: 4,
      scale: 1,
    };

    return createSignaturePreviewUrl(
      document,
      previewOptions
    );
  }, [document, hasSignature]);

  return (
    <section
      className="panel"
      aria-label="Signature document preview"
    >

      {/* Panel heading */}

      <div className="panel-header">

        <div className="flex items-center gap-2">

          <Eye
            size={17}
            className="text-primary"
          />

          <h2 className="panel-title">
            Document preview
          </h2>

        </div>

        <span className="text-xs text-muted">
          Simulation
        </span>

      </div>

      <div className="panel-body space-y-5">

        <p className="text-sm text-muted">
          See how your signature looks on a
          real-world document before exporting it.
        </p>

        {/* Document type selection */}

        <div
          className="grid grid-cols-3 gap-2"
          role="group"
          aria-label="Document type"
        >

          {DOCUMENT_TYPES.map((type) => {
            const Icon = type.icon;

            return (
              <button
                key={type.value}
                type="button"
                aria-pressed={
                  documentType === type.value
                }
                onClick={() =>
                  setDocumentType(type.value)
                }
                className={`flex flex-col items-center gap-2 rounded-lg border px-3 py-3 text-xs font-medium transition-colors ${
                  documentType === type.value
                    ? "border-primary bg-primary-light text-primary"
                    : "border-border bg-surface hover:bg-surface-muted"
                }`}
              >

                <Icon size={18} />

                {type.label}

              </button>
            );
          })}

        </div>

        {/* Signature display size */}

        <div className="control-group">

          <label
            htmlFor="document-signature-size"
            className="control-label"
          >
            Signature display size

            <span className="control-value">
              {signatureSize} px
            </span>
          </label>

          <input
            id="document-signature-size"
            type="range"
            min={80}
            max={300}
            step={10}
            value={signatureSize}
            onChange={(event) =>
              setSignatureSize(
                Number(event.target.value)
              )
            }
          />

        </div>

        {/* Simulated document */}

        <div className="rounded-lg border border-border bg-surface-muted p-3 sm:p-5">

          <div className="mb-3 flex items-center justify-between gap-2 text-xs text-muted">

            <div className="flex items-center gap-2">

              <FileText size={14} />

              <span>
                Sample {documentType}
              </span>

            </div>

            <span>Preview only</span>

          </div>

          <div className="document-paper mx-auto max-w-xl">

            {documentType === "letter" && (
              <LetterPreview
                previewUrl={previewUrl}
                size={signatureSize}
              />
            )}

            {documentType === "contract" && (
              <ContractPreview
                previewUrl={previewUrl}
                size={signatureSize}
              />
            )}

            {documentType === "form" && (
              <FormPreview
                previewUrl={previewUrl}
                size={signatureSize}
              />
            )}

          </div>

        </div>

        <p className="text-xs leading-relaxed text-muted">
          This is a visual simulation only.
          Changing the preview size does not affect
          your exported image. No document is
          uploaded, modified or signed.
        </p>

      </div>

    </section>
  );
}

