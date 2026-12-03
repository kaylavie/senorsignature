
import type { Metadata } from "next";

import {
  PenLine,
  Waves,
  SlidersHorizontal,
  Download,
  ShieldCheck,
  FileText,
  MousePointer2,
  ArrowRight,
  Check,
  Fingerprint,
} from "lucide-react";

import Header from "@/components/header";
import Footer from "@/components/footer";
import SignatureEditor from "@/components/signature-editor";

// ========================================
// 1. Site configuration
// ========================================

const SITE_NAME = "Señor Signature";
const SITE_URL = "https://senorsignature.com";

const PAGE_TITLE =
  "Free Online Signature Maker & Smoother";

const PAGE_DESCRIPTION =
  "Draw, smooth and refine your handwritten signature online. Create transparent PNG, SVG and JPG signatures for documents. Free, private and no registration required.";

// ========================================
// 2. Page metadata
// ========================================

export const metadata: Metadata = {
  title: PAGE_TITLE,

  description: PAGE_DESCRIPTION,

  alternates: {
    canonical: SITE_URL,
  },

  openGraph: {
    title: `${PAGE_TITLE} | ${SITE_NAME}`,
    description: PAGE_DESCRIPTION,
    url: SITE_URL,
    siteName: SITE_NAME,
    type: "website",
  },

  twitter: {
    card: "summary",
    title: `${PAGE_TITLE} | ${SITE_NAME}`,
    description: PAGE_DESCRIPTION,
  },

  robots: {
    index: true,
    follow: true,
  },
};

// ========================================
// 3. Product features
// ========================================

const FEATURES = [
  {
    icon: PenLine,
    title: "Handwritten signature maker",
    description:
      "Create your own signature using a mouse, touchscreen or stylus. Draw naturally, with undo, redo and adjustable ink thickness.",
  },
  {
    icon: Waves,
    title: "Advanced signature smoothing",
    description:
      "Reduce shaky lines and uneven curves using multi-pass trajectory smoothing. Choose from five smoothing presets or fine-tune the strength yourself.",
  },
  {
    icon: SlidersHorizontal,
    title: "Non-destructive refinement",
    description:
      "Adjust pen style, slant, rotation, pressure and opacity without permanently changing your original drawing.",
  },
  {
    icon: Download,
    title: "Transparent signature images",
    description:
      "Download your signature as a transparent PNG, scalable SVG or JPG image. Adjust resolution, background colour and crop padding.",
  },
  {
    icon: FileText,
    title: "Document previews",
    description:
      "Preview how your handwritten signature will look on sample letters, contracts and forms before downloading it.",
  },
  {
    icon: ShieldCheck,
    title: "Local signature processing",
    description:
      "Your signature is created and processed directly in your browser. No signature uploads or account registration are required.",
  },
];

// ========================================
// 4. How-to instructions
// ========================================

const STEPS = [
  {
    number: "01",
    icon: MousePointer2,
    title: "Draw your signature",
    description:
      "Use your mouse, finger or stylus to write your signature in the drawing area.",
  },
  {
    number: "02",
    icon: SlidersHorizontal,
    title: "Refine your handwriting",
    description:
      "Choose your ink colour and thickness. Open advanced refinement to smooth uneven lines, adjust the pen style or change the signature angle.",
  },
  {
    number: "03",
    icon: Download,
    title: "Download or copy",
    description:
      "Choose PNG, SVG or JPG. Download your signature or copy it as a PNG image for use in a compatible document editor.",
  },
];

// ========================================
// 5. Smoothing presets
// ========================================

const SMOOTHING_PRESETS = [
  {
    label: "Original",
    strength: "0%",
    description:
      "Keep the original handwriting trajectory.",
  },
  {
    label: "Light",
    strength: "20%",
    description:
      "Reduce minor drawing irregularities.",
  },
  {
    label: "Natural",
    strength: "35%",
    description:
      "Retain most handwritten details.",
  },
  {
    label: "Smooth",
    strength: "70%",
    description:
      "Refine uneven lines and curves.",
  },
  {
    label: "Ultra",
    strength: "100%",
    description:
      "Apply maximum trajectory smoothing.",
  },
];

// ========================================
// 6. Export format information
// ========================================

const EXPORT_FORMATS = [
  {
    format: "PNG",
    title: "Transparent signature",
    description:
      "Suitable for inserting signatures into documents without a visible white rectangle.",
    benefits: [
      "Transparent backgrounds",
      "Adjustable image resolution",
      "Suitable for most document editors",
    ],
  },
  {
    format: "SVG",
    title: "Vector signature",
    description:
      "A scalable signature image that preserves its sharpness when resized.",
    benefits: [
      "Resolution-independent graphics",
      "Scalable vector paths",
      "Suitable for web and design projects",
    ],
  },
  {
    format: "JPG",
    title: "Standard signature image",
    description:
      "A widely supported image format for applications that require a solid background.",
    benefits: [
      "Broad application compatibility",
      "Adjustable compression quality",
      "White or custom background",
    ],
  },
];

// ========================================
// 7. Frequently asked questions
// ========================================

const FAQS = [
  {
    question:
      "What is Señor Signature?",
    answer:
      "Señor Signature is a free online handwritten signature maker. It lets you draw, smooth, refine and export your signature as a PNG, SVG or JPG image directly from your browser.",
  },
  {
    question:
      "How can I make my mouse-drawn signature smoother?",
    answer:
      "Draw your signature, then open Advanced refinement. Choose a smoothing preset or adjust the smoothing strength slider. The application processes the original handwriting coordinates using noise reduction, coordinate resampling and weighted trajectory smoothing.",
  },
  {
    question:
      "Can I smooth my signature without redrawing it?",
    answer:
      "Yes. Señor Signature preserves the original drawing coordinates. You can increase or decrease smoothing, change pen styles and adjust other appearance settings without permanently modifying the original strokes.",
  },
  {
    question:
      "How do I create a signature with a transparent background?",
    answer:
      "Draw your signature, select PNG or SVG as the export format and choose Transparent under Export settings. Enable automatic cropping to remove unnecessary empty space around the signature.",
  },
  {
    question:
      "Can I use my signature in Microsoft Word or Google Docs?",
    answer:
      "Yes. Download your signature as a PNG image and insert it into your document. You can also use the Copy image button and paste the signature into applications that support image clipboard content.",
  },
  {
    question:
      "What is the difference between PNG, SVG and JPG signatures?",
    answer:
      "PNG supports transparent backgrounds and works with most document editors. SVG preserves scalable vector graphics. JPG provides broad image compatibility but does not support transparent backgrounds.",
  },
  {
    question:
      "Does Señor Signature work on mobile devices?",
    answer:
      "The signature editor supports mouse, touchscreen and stylus input. You can draw with your finger on a compatible mobile browser. Clipboard and download behaviour may vary between devices.",
  },
  {
    question:
      "Is my signature uploaded or stored?",
    answer:
      "Signature drawing, refinement and image generation take place locally in your browser. The application does not upload your signature drawing to a server. Download your signature before closing or refreshing the page.",
  },
  {
    question:
      "Is Señor Signature free?",
    answer:
      "Yes. The signature drawing, refinement, preview and export features are available without payment or account registration.",
  },
  {
    question:
      "Is a signature image the same as a digital signature?",
    answer:
      "No. A signature image is a graphical representation of handwriting. A cryptographic digital signature uses mathematical techniques to authenticate information and detect changes. Señor Signature does not provide cryptographic signing, identity verification or document authentication.",
  },
];

// ========================================
// 8. Structured data
// ========================================

const STRUCTURED_DATA = {
  "@context": "https://schema.org",

  "@graph": [
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      name: SITE_NAME,
      url: SITE_URL,
      description: PAGE_DESCRIPTION,
      inLanguage: "en",
    },

    {
      "@type": "WebPage",
      "@id": `${SITE_URL}/#webpage`,
      url: SITE_URL,
      name: PAGE_TITLE,
      description: PAGE_DESCRIPTION,
      isPartOf: {
        "@id": `${SITE_URL}/#website`,
      },
      mainEntity: {
        "@id": `${SITE_URL}/#application`,
      },
      inLanguage: "en",
    },

    {
      "@type": "WebApplication",
      "@id": `${SITE_URL}/#application`,
      name: SITE_NAME,
      url: SITE_URL,
      description: PAGE_DESCRIPTION,
      applicationCategory: "UtilitiesApplication",
      operatingSystem: "Any",
      browserRequirements:
        "Requires JavaScript and a compatible modern browser.",
      isAccessibleForFree: true,

      offers: {
        "@type": "Offer",
        price: "0",
        priceCurrency: "USD",
      },

      featureList: [
        "Handwritten signature drawing",
        "Mouse, touch and stylus input",
        "Multi-pass trajectory smoothing",
        "Adjustable smoothing strength",
        "Non-destructive signature refinement",
        "Pen style selection",
        "Transparent PNG export",
        "SVG vector export",
        "JPG image export",
        "Automatic signature cropping",
        "Clipboard image copying",
        "Document signature previews",
      ],
    },

    {
      "@type": "FAQPage",
      "@id": `${SITE_URL}/#faq`,
      mainEntity: FAQS.map((item) => ({
        "@type": "Question",
        name: item.question,
        acceptedAnswer: {
          "@type": "Answer",
          text: item.answer,
        },
      })),
    },
  ],
};

// ========================================
// 9. Reusable section heading
// ========================================

function SectionHeading({
  eyebrow,
  title,
  description,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
}) {
  return (
    <div className="mx-auto mb-10 max-w-2xl text-center">

      {eyebrow && (
        <p className="mb-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-muted">

          {eyebrow}

        </p>
      )}

      <h2 className="text-3xl sm:text-4xl">

        {title}

      </h2>

      {description && (
        <p className="mt-4 text-sm leading-relaxed text-muted">

          {description}

        </p>
      )}

    </div>
  );
}

// ========================================
// 10. Illustrative smoothing comparison
// ========================================

function SmoothingIllustration() {

  return (
    <div className="grid gap-4 sm:grid-cols-2">

      {/* Original trajectory */}

      <div className="overflow-hidden rounded-xl border border-border bg-surface">

        <div className="flex items-center justify-between border-b border-border px-4 py-3">

          <span className="text-xs font-medium">

            Original drawing

          </span>

          <span className="text-[10px] text-muted">

            0% smoothing

          </span>

        </div>

        <svg
          viewBox="0 0 320 120"
          className="w-full"
          role="img"
          aria-label="Illustration of an uneven handwritten signature trajectory"
        >

          <line
            x1="15"
            y1="94"
            x2="305"
            y2="94"
            stroke="#dedfd9"
            strokeDasharray="4 4"
          />

          <path
            d="
              M24 90
              L36 69 L43 74 L56 49
              L62 54 L74 24 L81 28
              L89 47 L83 69 L71 86
              L61 78 L74 62 L91 55
              L103 61 L111 76 L101 91
              L121 61 L131 68 L125 91
              L146 63 L156 70 L150 91
              L174 62 L183 69 L177 88
              L198 65 L209 73 L204 90
              L226 65 L238 74 L251 79
              L265 74 L281 79 L296 75
            "
            fill="none"
            stroke="#243b53"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

        </svg>

      </div>

      {/* Refined trajectory */}

      <div className="overflow-hidden rounded-xl border border-border bg-surface">

        <div className="flex items-center justify-between border-b border-border px-4 py-3">

          <span className="text-xs font-medium">

            Refined signature

          </span>

          <span className="text-[10px] text-success">

            Smoothed trajectory

          </span>

        </div>

        <svg
          viewBox="0 0 320 120"
          className="w-full"
          role="img"
          aria-label="Illustration of a smoother handwritten signature trajectory"
        >

          <line
            x1="15"
            y1="94"
            x2="305"
            y2="94"
            stroke="#dedfd9"
            strokeDasharray="4 4"
          />

          <path
            d="
              M24 90
              C42 67 61 29 76 30
              C95 33 86 69 72 83
              C59 96 61 73 81 61
              C99 50 117 64 103 89
              Q129 49 125 89
              Q155 49 150 89
              Q181 49 177 86
              Q207 53 204 87
              C229 51 244 83 266 77
              Q284 78 296 75
            "
            fill="none"
            stroke="#243b53"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

        </svg>

      </div>

    </div>
  );
}

// ========================================
// 11. Homepage
// ========================================

export default function HomePage() {

  return (
    <>

      {/* Structured data */}

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(
            STRUCTURED_DATA
          ).replace(/</g, "\\u003c"),
        }}
      />

      <Header />

      <main id="main-content">

        {/* ========================================
            A. HERO
            ======================================== */}

        <section className="hero">

          <div className="site-container">

            <p className="hero-eyebrow">

              Every signature deserves character

            </p>

            <h1 className="hero-title">

              Free Online Signature Maker

            </h1>

            <p className="hero-description">

              Draw, smooth and refine your handwritten
              signature. Download a transparent image
              for your documents in seconds.

            </p>

          </div>

        </section>

        {/* ========================================
            B. SIGNATURE EDITOR
            ======================================== */}

        <div className="site-container pb-12 sm:pb-16">

          <SignatureEditor />

        </div>

        {/* ========================================
            C. HOW IT WORKS
            ======================================== */}

        <section
          id="how-it-works"
          className="section border-y border-border bg-surface"
        >

          <div className="site-container">

            <SectionHeading
              eyebrow="Three simple steps"
              title="Create your handwritten signature"
              description="No complicated software or registration. Draw your signature, refine it and export an image."
            />

            <div className="mx-auto grid max-w-5xl gap-8 md:grid-cols-3">

              {STEPS.map((step) => {

                const Icon = step.icon;

                return (
                  <article
                    key={step.number}
                    className="relative space-y-4"
                  >

                    <div className="flex items-center justify-between">

                      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary-light text-primary">

                        <Icon
                          size={23}
                          strokeWidth={1.5}
                          aria-hidden="true"
                        />

                      </div>

                      <span className="font-serif text-4xl text-border">

                        {step.number}

                      </span>

                    </div>

                    <h3 className="text-xl">

                      {step.title}

                    </h3>

                    <p className="text-sm leading-relaxed text-muted">

                      {step.description}

                    </p>

                  </article>
                );

              })}

            </div>

          </div>

        </section>

        {/* ========================================
            D. SIGNATURE SMOOTHING
            ======================================== */}

        <section
          id="signature-smoothing"
          className="section"
        >

          <div className="site-container">

            <SectionHeading
              eyebrow="Beyond basic drawing"
              title="Turn uneven handwriting into smoother signatures"
              description="Mouse-drawn signatures can look shaky or uneven. Our refinement engine processes the handwriting trajectory to produce cleaner, more continuous curves."
            />

            <div className="mx-auto max-w-4xl">

              <SmoothingIllustration />

              <p className="mt-3 text-center text-[11px] text-muted">

                Illustrative comparison. Actual results
                depend on your original handwriting
                and refinement settings.

              </p>

              <div className="mt-8 grid gap-3 sm:grid-cols-3 lg:grid-cols-5">

                {SMOOTHING_PRESETS.map((preset) => (

                  <article
                    key={preset.label}
                    className="rounded-lg border border-border bg-surface p-4"
                  >

                    <p className="font-serif text-2xl text-primary">

                      {preset.strength}

                    </p>

                    <h3 className="mt-2 font-sans text-xs font-semibold tracking-normal">

                      {preset.label}

                    </h3>

                    <p className="mt-2 text-[11px] leading-relaxed text-muted">

                      {preset.description}

                    </p>

                  </article>

                ))}

              </div>

              <div className="mt-8 rounded-xl border border-border bg-surface p-5 sm:p-6">

                <div className="flex items-start gap-4">

                  <Fingerprint
                    size={26}
                    strokeWidth={1.5}
                    className="shrink-0 text-primary"
                    aria-hidden="true"
                  />

                  <div>

                    <h3 className="text-lg">

                      Your handwriting remains yours

                    </h3>

                    <p className="mt-2 text-sm leading-relaxed text-muted">

                      Refinement does not overwrite
                      the original drawing coordinates.
                      Experiment with stronger smoothing,
                      change the pen style or adjust
                      the signature angle without
                      having to start over.

                    </p>

                    <p className="mt-2 text-xs text-muted">

                      Higher smoothing levels may reduce
                      small loops and sharp handwriting
                      details. Choose a level that
                      preserves your preferred appearance.

                    </p>

                  </div>

                </div>

              </div>

            </div>

          </div>

        </section>

        {/* ========================================
            E. PRODUCT FEATURES
            ======================================== */}

        <section
          id="features"
          className="section border-y border-border bg-surface"
        >

          <div className="site-container">

            <SectionHeading
              eyebrow="Signature editing tools"
              title="More than a signature generator"
              description="Create a handwritten signature image with control over its shape, appearance and export quality."
            />

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">

              {FEATURES.map((feature) => {

                const Icon = feature.icon;

                return (
                  <article
                    key={feature.title}
                    className="rounded-xl border border-border bg-background p-6"
                  >

                    <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-lg bg-primary-light text-primary">

                      <Icon
                        size={21}
                        strokeWidth={1.6}
                        aria-hidden="true"
                      />

                    </div>

                    <h3 className="text-xl">

                      {feature.title}

                    </h3>

                    <p className="mt-3 text-sm leading-relaxed text-muted">

                      {feature.description}

                    </p>

                  </article>
                );

              })}

            </div>

          </div>

        </section>

        {/* ========================================
            F. IMAGE FORMATS
            ======================================== */}

        <section
          id="signature-formats"
          className="section"
        >

          <div className="site-container">

            <SectionHeading
              eyebrow="Download options"
              title="Choose the right signature image format"
              description="Export your handwritten signature for documents, presentations, websites and other compatible applications."
            />

            <div className="grid gap-4 md:grid-cols-3">

              {EXPORT_FORMATS.map((item) => (

                <article
                  key={item.format}
                  className="rounded-xl border border-border bg-surface p-6"
                >

                  <span className="inline-block rounded-md bg-primary-light px-3 py-1.5 text-xs font-semibold text-primary">

                    .{item.format.toLowerCase()}

                  </span>

                  <h3 className="mt-5 text-xl">

                    {item.title}

                  </h3>

                  <p className="mt-3 text-sm leading-relaxed text-muted">

                    {item.description}

                  </p>

                  <ul className="mt-5 space-y-3">

                    {item.benefits.map((benefit) => (

                      <li
                        key={benefit}
                        className="flex items-start gap-2 text-xs text-muted"
                      >

                        <Check
                          size={15}
                          className="shrink-0 text-success"
                          aria-hidden="true"
                        />

                        {benefit}

                      </li>

                    ))}

                  </ul>

                </article>

              ))}

            </div>

          </div>

        </section>

        {/* ========================================
            G. PRIVACY
            ======================================== */}

        <section
          id="privacy"
          className="section border-y border-border bg-surface"
        >

          <div className="site-container">

            <div className="mx-auto grid max-w-4xl items-center gap-8 md:grid-cols-[1fr_1.4fr]">

              <div>

                <ShieldCheck
                  size={40}
                  strokeWidth={1.3}
                  className="mb-5 text-primary"
                  aria-hidden="true"
                />

                <h2 className="text-3xl sm:text-4xl">

                  Your signature is personal.

                </h2>

                <p className="mt-3 font-serif text-xl text-primary">

                  Keep it that way.

                </p>

              </div>

              <div className="space-y-4">

                <p className="text-sm leading-relaxed text-muted">

                  Señor Signature processes your
                  signature locally using your
                  browser. Drawing, smoothing,
                  rendering and image generation
                  take place on your device.

                </p>

                <ul className="space-y-3">

                  {[
                    "No signature uploads to a server",
                    "No account required",
                    "No signature database",
                    "No automatic saving of your drawings",
                  ].map((item) => (

                    <li
                      key={item}
                      className="flex items-center gap-3 text-sm"
                    >

                      <Check
                        size={16}
                        className="shrink-0 text-success"
                        aria-hidden="true"
                      />

                      {item}

                    </li>

                  ))}

                </ul>

                <p className="text-xs leading-relaxed text-muted">

                  Download your signature before
                  refreshing or closing the page.
                  Your active drawing is held in
                  application memory during your session.

                </p>

              </div>

            </div>

          </div>

        </section>

        {/* ========================================
            H. FAQ
            ======================================== */}

        <section
          id="faq"
          className="section"
        >

          <div className="site-container">

            <SectionHeading
              eyebrow="Help and information"
              title="Frequently asked questions"
              description="Learn how to create, smooth, download and use your handwritten signature."
            />

            <div className="mx-auto max-w-3xl space-y-3">

              {FAQS.map((item) => (

                <details
                  key={item.question}
                  className="group rounded-lg border border-border bg-surface"
                >

                  <summary className="flex list-none items-center justify-between gap-4 px-5 py-4 text-sm font-medium [&::-webkit-details-marker]:hidden">

                    {item.question}

                    <span
                      aria-hidden="true"
                      className="shrink-0 text-lg font-normal text-muted transition-transform group-open:rotate-45"
                    >

                      +

                    </span>

                  </summary>

                  <div className="border-t border-border px-5 py-4">

                    <p className="text-sm leading-relaxed text-muted">

                      {item.answer}

                    </p>

                  </div>

                </details>

              ))}

            </div>

          </div>

        </section>

        {/* ========================================
            I. FINAL CALL TO ACTION
            ======================================== */}

        <section className="border-t border-border bg-primary py-14 text-white">

          <div className="site-container text-center">

            <p className="mb-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-white/60">

              Señor Signature

            </p>

            <h2 className="text-3xl sm:text-4xl">

              Make your mark.

            </h2>

            <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-white/75">

              Create a signature that feels like yours.
              Draw it, refine it and take it with you.

            </p>

            <a
              href="#signature-maker"
              className="btn mt-7 bg-white px-6 text-primary hover:bg-primary-light"
            >

              Create your signature

              <ArrowRight
                size={17}
                strokeWidth={1.7}
                aria-hidden="true"
              />

            </a>

          </div>

        </section>

      </main>

      <Footer />

    </>
  );
}

