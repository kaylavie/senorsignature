
import Link from "next/link";

import {
  Signature,
  ShieldCheck,
  ArrowUpRight,
} from "lucide-react";

// ========================================
// 1. Navigation configuration
// ========================================

const TOOL_LINKS = [
  {
    label: "Online Signature Maker",
    href: "/#signature-maker",
    available: true,
  },
  {
    label: "Signature Refiner",
    href: "/#signature-maker",
    available: true,
  },
  {
    label: "Initials Maker",
    href: "/initials-maker",
    available: false,
  },
  {
    label: "Signature Background Remover",
    href: "/signature-background-remover",
    available: false,
  },
  {
    label: "Signature Converter",
    href: "/signature-converter",
    available: false,
  },
  {
    label: "Phone Signature",
    href: "/phone-signature",
    available: false,
  },
];

const RESOURCE_LINKS = [
  {
    label: "How It Works",
    href: "/#how-it-works",
  },
  {
    label: "Features",
    href: "/#features",
  },
  {
    label: "Frequently Asked Questions",
    href: "/#faq",
  },
  {
    label: "Privacy",
    href: "/#privacy",
  },
];

// ========================================
// 2. Footer component
// ========================================

export default function Footer() {
  const year = 2026;

  return (
    <footer className="mt-16 border-t border-border bg-surface">

      <div className="site-container">

        {/* Main footer content */}

        <div className="grid grid-cols-1 gap-10 py-12 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr]">

          {/* Brand and description */}

          <div className="space-y-4">

            <Link
              href="/"
              className="inline-flex items-center gap-3"
              aria-label="Señor Signature homepage"
            >

              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary text-white">

                <Signature
                  size={24}
                  strokeWidth={1.6}
                />

              </div>

              <span className="font-serif text-xl font-semibold tracking-tight">
                Señor Signature
              </span>

            </Link>

            <p className="max-w-sm text-sm leading-relaxed text-muted">
              Create, refine and export your handwritten
              signature with free, browser-based tools
              designed for everyday documents.
            </p>

            <p className="font-serif text-sm italic text-primary">
              A little character in every stroke.
            </p>

            <div className="flex items-center gap-2 pt-2 text-xs text-muted">

              <ShieldCheck
                size={17}
                className="text-success"
              />

              Private by design

            </div>

          </div>

          {/* Signature tools */}

          <nav aria-label="Signature tools">

            <h2 className="mb-4 font-sans text-xs font-semibold uppercase tracking-wider">
              Signature tools
            </h2>

            <ul className="space-y-3">

              {TOOL_LINKS.map((tool) => (
                <li key={tool.label}>

                  {tool.available ? (
                    <Link
                      href={tool.href}
                      className="text-sm text-muted transition-colors hover:text-primary"
                    >
                      {tool.label}
                    </Link>
                  ) : (
                    <span className="flex flex-wrap items-center gap-2 text-sm text-muted/70">

                      {tool.label}

                      <span className="rounded-sm bg-surface-muted px-1.5 py-0.5 text-[9px] uppercase tracking-wide">
                        Soon
                      </span>

                    </span>
                  )}

                </li>
              ))}

            </ul>

          </nav>

          {/* Resources */}

          <nav aria-label="Resources">

            <h2 className="mb-4 font-sans text-xs font-semibold uppercase tracking-wider">
              Resources
            </h2>

            <ul className="space-y-3">

              {RESOURCE_LINKS.map((resource) => (
                <li key={resource.href}>

                  <Link
                    href={resource.href}
                    className="text-sm text-muted transition-colors hover:text-primary"
                  >
                    {resource.label}
                  </Link>

                </li>
              ))}

            </ul>

            <div className="mt-6">

              <Link
                href="/#signature-maker"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"
              >

                Create your signature

                <ArrowUpRight size={14} />

              </Link>

            </div>

          </nav>

        </div>

        {/* Privacy and usage notice */}

        <div className="border-t border-border py-6">

          <div className="flex items-start gap-3">

            <ShieldCheck
              size={20}
              className="mt-0.5 shrink-0 text-success"
            />

            <div>

              <p className="text-sm font-medium">
                Your signature belongs to you.
              </p>

              <p className="mt-1 max-w-3xl text-xs leading-relaxed text-muted">
                Signature creation and image processing
                take place locally in your browser.
                No account is required, and your signature
                is not uploaded to our servers.
                Señor Signature creates reusable signature
                images, not certified digital signatures
                or identity verification records.
              </p>

            </div>

          </div>

        </div>

        {/* Copyright */}

        <div className="flex flex-col gap-3 border-t border-border py-5 text-xs text-muted sm:flex-row sm:items-center sm:justify-between">

          <p>
            &copy; {year} Señor Signature.
            All rights reserved.
          </p>

          <div className="flex flex-wrap items-center gap-4">

            <span>Free to use</span>

            <span>No watermarks</span>

            <span>No registration</span>

          </div>

        </div>

      </div>

    </footer>
  );
}

