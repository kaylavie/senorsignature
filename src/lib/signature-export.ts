
import type {
  SignatureDocument,
  ExportOptions,
} from "@/types/signature";

import {
  renderSignature,
  getSignatureBounds,
  getSignatureViewBox,
} from "@/lib/signature-engine";

// ========================================
// 1. XML utilities
// ========================================

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

// ========================================
// 2. Export dimensions
// ========================================

export interface ExportDimensions {
  x: number;
  y: number;
  width: number;
  height: number;
  pixelWidth: number;
  pixelHeight: number;
  viewBox: string;
}

export function getExportDimensions(
  document: SignatureDocument,
  options: ExportOptions
): ExportDimensions {
  const { strokes, settings, dimensions } = document;

  const bounds = options.autoCrop
    ? getSignatureBounds(
        strokes,
        settings,
        dimensions
      )
    : null;

  const viewBox = getSignatureViewBox(
    bounds,
    dimensions,
    options.padding
  );

  const [x, y, width, height] = viewBox
    .split(" ")
    .map(Number);

  return {
    x,
    y,
    width,
    height,
    pixelWidth: Math.max(
      1,
      Math.round(width * options.scale)
    ),
    pixelHeight: Math.max(
      1,
      Math.round(height * options.scale)
    ),
    viewBox,
  };
}

// ========================================
// 3. Background configuration
// ========================================

function getBackgroundColor(
  options: ExportOptions
): string | null {
  if (options.background === "custom") {
    return options.backgroundColor;
  }

  if (
    options.background === "white" ||
    options.format === "jpg"
  ) {
    return "#ffffff";
  }

  return null;
}

// ========================================
// 4. Generate SVG document
// ========================================

export function generateSignatureSvg(
  document: SignatureDocument,
  options: ExportOptions
): string {
  const { strokes, settings, dimensions } = document;

  const rendered = renderSignature(
    strokes,
    settings,
    dimensions
  );

  const output = getExportDimensions(
    document,
    options
  );

  const background = getBackgroundColor(options);

  const backgroundElement = background
    ? `<rect
        x="${output.x}"
        y="${output.y}"
        width="${output.width}"
        height="${output.height}"
        fill="${escapeXml(background)}"
      />`
    : "";

  const paths = rendered
    .map(
      (stroke) => `
        <path
          d="${escapeXml(stroke.path)}"
          fill="${escapeXml(stroke.color)}"
          opacity="${stroke.opacity}"
        />
      `
    )
    .join("");

  return `
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="${output.pixelWidth}"
      height="${output.pixelHeight}"
      viewBox="${output.viewBox}"
    >
      <title>Handwritten Signature</title>
      ${backgroundElement}
      ${paths}
    </svg>
  `.trim();
}

// ========================================
// 5. Generate SVG Blob
// ========================================

export function createSvgBlob(
  document: SignatureDocument,
  options: ExportOptions
): Blob {
  const svg = generateSignatureSvg(
    document,
    options
  );

  return new Blob([svg], {
    type: "image/svg+xml;charset=utf-8",
  });
}

// ========================================
// 6. Load SVG into an image
// ========================================

function loadImage(
  source: string
): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();

    image.onload = () => resolve(image);

    image.onerror = () =>
      reject(
        new Error("Unable to render signature image.")
      );

    image.src = source;
  });
}

// ========================================
// 7. Canvas to Blob
// ========================================

function canvasToBlob(
  canvas: HTMLCanvasElement,
  mimeType: string,
  quality?: number
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) {
          resolve(blob);
        } else {
          reject(
            new Error("Unable to generate image file.")
          );
        }
      },
      mimeType,
      quality
    );
  });
}

// ========================================
// 8. Generate raster image
// ========================================

export async function createRasterBlob(
  signatureDocument: SignatureDocument,
  options: ExportOptions
): Promise<Blob> {
  const output = getExportDimensions(
    signatureDocument,
    options
  );

  const svgBlob = createSvgBlob(
    signatureDocument,
    options
  );

  const objectUrl = URL.createObjectURL(svgBlob);

  try {
    const image = await loadImage(objectUrl);

    const canvas = window.document.createElement(
      "canvas"
    );

    canvas.width = output.pixelWidth;
    canvas.height = output.pixelHeight;

    const context = canvas.getContext("2d");

    if (!context) {
      throw new Error("Canvas is not supported.");
    }

    context.imageSmoothingEnabled = true;
    context.imageSmoothingQuality = "high";

    const background = getBackgroundColor(options);

    if (background) {
      context.fillStyle = background;

      context.fillRect(
        0,
        0,
        canvas.width,
        canvas.height
      );
    }

    context.drawImage(
      image,
      0,
      0,
      canvas.width,
      canvas.height
    );

    const mimeType =
      options.format === "jpg"
        ? "image/jpeg"
        : "image/png";

    return await canvasToBlob(
      canvas,
      mimeType,
      options.quality
    );
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

// ========================================
// 9. Generate export file
// ========================================

export async function createSignatureBlob(
  document: SignatureDocument,
  options: ExportOptions
): Promise<Blob> {
  if (!document.strokes.some(
    (stroke) => stroke.points.length > 0
  )) {
    throw new Error("Draw a signature before exporting.");
  }

  if (options.format === "svg") {
    return createSvgBlob(document, options);
  }

  return createRasterBlob(document, options);
}

// ========================================
// 10. Filename sanitization
// ========================================

function sanitizeFilename(
  filename: string
): string {
  return (
    filename
      .trim()
      .replace(/\.(png|svg|jpg|jpeg)$/i, "")
      .replace(/[^a-zA-Z0-9_-]/g, "-")
      .replace(/-+/g, "-")
      .replace(/^-|-$/g, "") ||
    "my-signature"
  );
}

// ========================================
// 11. Download signature
// ========================================

export async function downloadSignature(
  signatureDocument: SignatureDocument,
  options: ExportOptions
): Promise<void> {
  const blob = await createSignatureBlob(
    signatureDocument,
    options
  );

  const objectUrl = URL.createObjectURL(blob);

  const filename =
    `${sanitizeFilename(options.filename)}.` +
    options.format;

  const link = window.document.createElement("a");

  link.href = objectUrl;
  link.download = filename;
  link.style.display = "none";

  window.document.body.appendChild(link);

  link.click();

  link.remove();

  window.setTimeout(() => {
    URL.revokeObjectURL(objectUrl);
  }, 1000);
}

// ========================================
// 12. Copy signature to clipboard
// ========================================

export async function copySignatureToClipboard(
  document: SignatureDocument,
  options: ExportOptions
): Promise<void> {
  if (
    !navigator.clipboard ||
    typeof ClipboardItem === "undefined"
  ) {
    throw new Error(
      "Image clipboard copying is not supported " +
      "by this browser. Download the signature instead."
    );
  }

  const pngOptions: ExportOptions = {
    ...options,
    format: "png",
  };

  const imagePromise = createSignatureBlob(
    document,
    pngOptions
  );

  const clipboardItem = new ClipboardItem({
    "image/png": imagePromise,
  });

  await navigator.clipboard.write([
    clipboardItem,
  ]);
}

// ========================================
// 13. Export preview URL
// ========================================

export function createSignaturePreviewUrl(
  document: SignatureDocument,
  options: ExportOptions
): string {
  const svg = generateSignatureSvg(
    document,
    options
  );

  return (
    "data:image/svg+xml;charset=utf-8," +
    encodeURIComponent(svg)
  );
}

