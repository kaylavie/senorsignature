
import type { Metadata } from "next";
import Link from "next/link";

import {
  PenLine,
  SlidersHorizontal,
  Download,
  ShieldCheck,
  Smartphone,
  ScanLine,
  Image,
  Layers,
  FileText,
  ArrowRight,
  Check,
  Zap,
} from "lucide-react";

import Header from "@/components/header";
import Footer from "@/components/footer";
import SignatureEditor from "@/components/signature-editor";

// ========================================
// 1. Page metadata
// ========================================

export const metadata: Metadata = {
  title: {
    absolute:
      "Free Online Signature Maker & Generator | Señor Signature",
  },

  description:
    "Draw, refine and download your handwritten signature " +
    "as a transparent PNG, SVG or JPG. Free online signature " +
    "maker with natural ink strokes and no registration.",

  alternates: {
    canonical: "https://senorsignature.com/",
  },
};

// ========================================
// 2. Feature configuration
// ========================================

const FEATURES = [
  {
    icon: PenLine,
    title: "Natural handwriting",
    description:
      "Create smooth, expressive signatures using your mouse, finger or stylus.",
  },
  {
    icon: SlidersHorizontal,
    title: "Signature refinement",
    description:
      "Adjust smoothing, thickness, pressure, slant, rotation and ink opacity without redrawing.",
  },
  {
    icon: ScanLine,
    title: "Automatic cropping",
    description:
      "Remove unnecessary whitespace around your signature for cleaner document placement.",
  },
  {
    icon: Image,
    title: "Transparent backgrounds",
    description:
      "Download transparent signature images that blend naturally into your documents.",
  },
  {
    icon: Layers,
    title: "High-resolution exports",
    description:
      "Export PNG, JPG or scalable SVG images with adjustable output resolution.",
  },
  {
    icon: FileText,
    title: "Document preview",
    description:
      "See how your signature appears on sample letters, agreements and application forms.",
  },
  {
    icon: Smartphone,
    title: "Touchscreen support",
    description:
      "Draw directly on your phone, tablet or touchscreen computer.",
  },
  {
    icon: ShieldCheck,
    title: "Private by design",
    description:
      "Your signature is processed locally in your browser without being uploaded to our servers.",
  },
];

// ========================================
// 3. How it works
// ========================================

const STEPS = [
  {
    number: "01",
    icon: PenLine,
    title: "Draw your signature",
    description:
      "Use your mouse, finger or stylus to draw your signature on the canvas.",
  },
  {
    number: "02",
    icon: SlidersHorizontal,
    title: "Refine your strokes",
    description:
      "Customize the ink colour, thickness, smoothing and other handwriting properties.",
  },
  {
    number: "03",
    icon: Download,
    title: "Download or copy",
    description:
      "Export your signature as an image or copy it directly to your clipboard.",
  },
];

// ========================================
// 4. Use cases
// ========================================

const USE_CASES = [
  {
    title: "Word documents",
    description:
      "Insert your transparent PNG signature into Microsoft Word and other word processors.",
  },
  {
    title: "PDF documents",
    description:
      "Download your signature and insert it using a compatible PDF editor.",
  },
  {
    title: "Business correspondence",
    description:
      "Add a handwritten touch to letters, proposals and professional correspondence.",
  },
  {
    title: "Application forms",
    description:
      "Create reusable signature images for compatible electronic application forms.",
  },
  {
    title: "Personal stationery",
    description:
      "Customize handwritten signatures for personal letters and stationery.",
  },
  {
    title: "Creative projects",
    description:
      "Export scalable SVG signatures for graphic design and personal branding.",
  },
];

// ========================================
// 5. Frequently asked questions
// ========================================

const FAQS = [
  {
    question: "How do I create a signature online?",
    answer:
      "Draw your signature using the canvas above. " +
      "You can adjust its appearance using the refinement " +
      "controls, then download it as a PNG, SVG or JPG image.",
  },
  {
    question: "Is Señor Signature free?",
    answer:
      "Yes. You can create, refine and download signatures " +
      "without creating an account or paying a subscription.",
  },
  {
    question: "Can I create a signature with a transparent background?",
    answer:
      "Yes. Select PNG or SVG as your export format and " +
      "choose Transparent under the background settings. " +
      "Your exported signature will have no solid background.",
  },
  {
    question: "How can I make my mouse-drawn signature smoother?",
    answer:
      "Increase the smoothing and streamline settings in " +
      "the refinement panel. You can also adjust stroke " +
      "thickness and simulated pressure to achieve a more " +
      "natural handwritten appearance.",
  },
  {
    question: "Can I use my signature in Microsoft Word?",
    answer:
      "Yes. Download your signature as a PNG image and " +
      "insert it into your Word document using Insert > Pictures. " +
      "You can also try copying the image directly from " +
      "Señor Signature and pasting it into your document.",
  },
  {
    question: "Can I add my signature to a PDF?",
    answer:
      "Yes, if your PDF editor supports inserting signature " +
      "images or image objects. Download your signature as " +
      "a PNG file and insert it using your PDF editor. " +
      "Señor Signature does not directly modify PDF files.",
  },
  {
    question: "What is the difference between PNG, SVG and JPG?",
    answer:
      "PNG supports transparent backgrounds and is suitable " +
      "for most documents. SVG is a vector format that scales " +
      "without losing quality. JPG uses a solid background " +
      "and is widely supported by image applications.",
  },
  {
    question: "Is my signature stored or uploaded?",
    answer:
      "The signature editor processes your drawing locally " +
      "in your browser. Your signature is not uploaded to " +
      "our servers or saved in a permanent application database.",
  },
  {
    question: "Can I create a signature on my phone?",
    answer:
      "Yes. The drawing canvas supports touchscreen input, " +
      "allowing you to draw and refine your signature directly " +
      "on a compatible smartphone or tablet.",
  },
  {
    question: "Is a signature image the same as a digital signature?",
    answer:
      "No. Señor Signature creates reusable handwritten " +
      "signature images. It does not provide cryptographic " +
      "digital signatures, identity verification, timestamps " +
      "or document integrity certification. Whether a " +
      "signature image is acceptable depends on the document " +
      "and applicable requirements.",
  },
];

// ========================================
// 6. Structured data
// ========================================

const structuredData = {
  "@context": "https://schema.org",

  "@graph": [
    {
      "@type": "WebSite",
      "@id": "https://senorsignature.com/#website",
      url: "https://senorsignature.com/",
      name: "Señor Signature",
      alternateName: "Senor Signature",
      inLanguage: "en",
      description:
        "Free online signature creation and refinement tools.",
    },

    {
      "@type": "WebApplication",
      "@id": "https://senorsignature.com/#application",
      name: "Señor Signature",
      url: "https://senorsignature.com/",
      description:
        "Create, refine and export handwritten signature " +
        "images directly in your browser.",
      applicationCategory: "UtilitiesApplication",
      operatingSystem: "Any",
      browserRequirements:
        "Requires a modern browser with JavaScript enabled.",
      isAccessibleForFree: true,

      offers: {
        "@type": "Offer",
        price: "0",
        priceCurrency: "USD",
      },

      featureList: [
        "Handwritten signature drawing",
        "Mouse, touch and stylus input",
        "Stroke smoothing",
        "Adjustable ink thickness",
        "Simulated pen pressure",
        "Signature slant and rotation",
        "Transparent PNG export",
        "SVG vector export",
        "JPG image export",
        "Automatic signature cropping",
        "Document preview",
        "Clipboard image copying",
        "Local browser processing",
      ],
    },

    {
      "@type": "FAQPage",
      "@id": "https://senorsignature.com/#faq",

      mainEntity: FAQS.map((faq) => ({
        "@type": "Question",
        name: faq.question,

        acceptedAnswer: {
          "@type": "Answer",
          text: faq.answer,
        },
      })),
    },
  ],
};

// ========================================
// 7. Homepage
// ========================================

export default function Home() {
  return (
    <>

      {/* Structured data */}

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(
            structuredData
          ).replace(/</g, "\\u003c"),
        }}
      />

      <Header />

      <main id="main-content">

        {/* ========================================
            HERO
            ======================================== */}

        <section className="pb-8 pt-12 sm:pt-16">

          <div className="site-container text-center">

            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-border bg-surface px-4 py-1.5 text-xs font-medium text-muted">

              <Zap
                size={13}
                className="text-primary"
              />

              Free online signature maker

            </div>

            <h1 className="mx-auto max-w-4xl text-4xl sm:text-5xl lg:text-6xl">

              Your signature,
              {" "}

              <span className="italic text-primary">
                refined.
              </span>

            </h1>

            <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-muted sm:text-lg">

              Draw, customize and download your
              handwritten signature. Create natural
              ink strokes and beautiful signature
              images directly in your browser.

            </p>

            <div className="mt-5 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs text-muted">

              {[
                "Free to use",
                "No registration",
                "No watermarks",
              ].map((item) => (

                <span
                  key={item}
                  className="flex items-center gap-1.5"
                >

                  <Check
                    size={14}
                    className="text-success"
                  />

                  {item}

                </span>

              ))}

            </div>

          </div>

        </section>

        {/* ========================================
            SIGNATURE EDITOR
            ======================================== */}

        <div className="site-container">

          <SignatureEditor />

        </div>

        {/* ========================================
            HOW IT WORKS
            ======================================== */}

        <section
          id="how-it-works"
          className="section scroll-mt-6"
        >

          <div className="site-container">

            <div className="mb-10 text-center">

              <p className="mb-3 text-xs font-semibold uppercase tracking-[0.15em] text-primary">
                Simple by design
              </p>

              <h2 className="text-3xl sm:text-4xl">
                Create your signature in three steps
              </h2>

              <p className="mx-auto mt-3 max-w-xl text-sm text-muted">

                No complicated signing workflows.
                Just your signature, exactly how
                you want it.

              </p>

            </div>

            <div className="grid gap-5 md:grid-cols-3">

              {STEPS.map((step) => {

                const Icon = step.icon;

                return (

                  <article
                    key={step.number}
                    className="panel p-6"
                  >

                    <div className="mb-5 flex items-center justify-between">

                      <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-primary-light text-primary">

                        <Icon
                          size={21}
                          strokeWidth={1.6}
                        />

                      </div>

                      <span className="font-serif text-3xl text-muted/40">

                        {step.number}

                      </span>

                    </div>

                    <h3 className="text-xl">

                      {step.title}

                    </h3>

                    <p className="mt-3 text-sm leading-relaxed text-muted">

                      {step.description}

                    </p>

                  </article>

                );

              })}

            </div>

          </div>

        </section>

        {/* ========================================
            FEATURES
            ======================================== */}

        <section
          id="features"
          className="section scroll-mt-6 border-y border-border bg-surface"
        >

          <div className="site-container">

            <div className="mb-10 max-w-2xl">

              <p className="mb-3 text-xs font-semibold uppercase tracking-[0.15em] text-primary">

                Beyond a basic signature maker

              </p>

              <h2 className="text-3xl sm:text-4xl">

                More control over every stroke

              </h2>

              <p className="mt-4 text-sm leading-relaxed text-muted">

                Create a signature that feels like your
                own handwriting. Refine its appearance,
                preview it on documents and export it
                in the format you need.

              </p>

            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">

              {FEATURES.map((feature) => {

                const Icon = feature.icon;

                return (

                  <article
                    key={feature.title}
                    className="rounded-xl border border-border bg-background p-5"
                  >

                    <Icon
                      size={24}
                      strokeWidth={1.6}
                      className="mb-4 text-primary"
                    />

                    <h3 className="font-sans text-sm font-semibold tracking-normal">

                      {feature.title}

                    </h3>

                    <p className="mt-2 text-sm leading-relaxed text-muted">

                      {feature.description}

                    </p>

                  </article>

                );

              })}

            </div>

          </div>

        </section>

        {/* ========================================
            USE CASES
            ======================================== */}

        <section className="section">

          <div className="site-container">

            <div className="mb-10 max-w-2xl">

              <p className="mb-3 text-xs font-semibold uppercase tracking-[0.15em] text-primary">

                Made for everyday documents

              </p>

              <h2 className="text-3xl sm:text-4xl">

                One signature. Many possibilities.

              </h2>

              <p className="mt-4 text-sm leading-relaxed text-muted">

                Download a reusable signature image
                for compatible applications and
                document editors.

              </p>

            </div>

            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">

              {USE_CASES.map((item) => (

                <article
                  key={item.title}
                  className="panel p-5"
                >

                  <h3 className="font-sans text-sm font-semibold tracking-normal">

                    {item.title}

                  </h3>

                  <p className="mt-2 text-sm leading-relaxed text-muted">

                    {item.description}

                  </p>

                </article>

              ))}

            </div>

          </div>

        </section>

        {/* ========================================
            PRIVACY
            ======================================== */}

        <section
          id="privacy"
          className="scroll-mt-6"
        >

          <div className="site-container">

            <div className="rounded-2xl border border-border bg-primary-light p-8 sm:p-12">

              <div className="grid items-center gap-8 md:grid-cols-[1fr_auto]">

                <div>

                  <p className="mb-3 text-xs font-semibold uppercase tracking-[0.15em] text-primary">

                    Private by design

                  </p>

                  <h2 className="text-3xl sm:text-4xl">

                    Your signature stays yours.

                  </h2>

                  <p className="mt-4 max-w-2xl text-sm leading-relaxed text-muted">

                    Your signature is personal information.
                    That is why signature creation, refinement
                    and image processing take place locally
                    in your browser. No account or permanent
                    signature storage is required.

                  </p>

                  <div className="mt-6 flex flex-wrap gap-x-6 gap-y-3 text-sm text-primary">

                    {[
                      "No signature uploads",
                      "No signature database",
                      "No registration",
                    ].map((item) => (

                      <span
                        key={item}
                        className="flex items-center gap-2"
                      >

                        <Check size={15} />

                        {item}

                      </span>

                    ))}

                  </div>

                </div>

                <ShieldCheck
                  size={104}
                  strokeWidth={0.8}
                  className="hidden text-primary/40 md:block"
                />

              </div>

            </div>

          </div>

        </section>

        {/* ========================================
            FAQ
            ======================================== */}

        <section
          id="faq"
          className="section scroll-mt-6"
        >

          <div className="site-container">

            <div className="mx-auto max-w-3xl">

              <div className="mb-8 text-center">

                <p className="mb-3 text-xs font-semibold uppercase tracking-[0.15em] text-primary">

                  Questions and answers

                </p>

                <h2 className="text-3xl sm:text-4xl">

                  Frequently asked questions

                </h2>

              </div>

              <div className="divide-y divide-border overflow-hidden rounded-xl border border-border bg-surface">

                {FAQS.map((faq) => (

                  <details
                    key={faq.question}
                    className="group"
                  >

                    <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-5 text-sm font-medium hover:bg-surface-muted [&::-webkit-details-marker]:hidden">

                      {faq.question}

                      <span
                        aria-hidden="true"
                        className="shrink-0 text-xl font-normal text-muted transition-transform group-open:rotate-45"
                      >

                        +

                      </span>

                    </summary>

                    <div className="px-5 pb-5 text-sm leading-relaxed text-muted">

                      {faq.answer}

                    </div>

                  </details>

                ))}

              </div>

            </div>

          </div>

        </section>

        {/* ========================================
            FINAL CTA
            ======================================== */}

        <section className="pb-8">

          <div className="site-container text-center">

            <h2 className="text-3xl sm:text-4xl">

              Make your mark.

            </h2>

            <p className="mx-auto mt-3 max-w-lg text-sm text-muted">

              Create a signature that looks and
              feels like your own.

            </p>

            <Link
              href="/#signature-maker"
              className="btn btn-primary mt-6"
            >

              Create your signature

              <ArrowRight size={16} />

            </Link>

          </div>

        </section>

      </main>

      <Footer />

    </>
  );
}

