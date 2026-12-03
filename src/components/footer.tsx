
import Link from "next/link";
import Image from "next/image";

import {
  ShieldCheck,
  ArrowUpRight,
} from "lucide-react";

// ========================================
// 1. Footer navigation
// ========================================

const TOOL_LINKS = [
  {
    label: "Signature maker",
    href: "/#signature-maker",
  },
  {
    label: "Signature refinement",
    href: "/#signature-maker",
  },
  {
    label: "Transparent signatures",
    href: "/#signature-maker",
  },
];

const RESOURCE_LINKS = [
  {
    label: "How it works",
    href: "/#how-it-works",
  },
  {
    label: "Features",
    href: "/#features",
  },
  {
    label: "Frequently asked questions",
    href: "/#faq",
  },
  {
    label: "Privacy",
    href: "/#privacy",
  },
];

// ========================================
// 2. Reusable footer navigation
// ========================================

interface FooterLink {
  label: string;
  href: string;
}

function FooterNavigation({
  title,
  links,
}: {
  title: string;
  links: FooterLink[];
}) {

  return (
    <nav aria-label={title}>

      <h2 className="mb-4 font-sans text-xs font-semibold tracking-normal text-foreground">

        {title}

      </h2>

      <ul className="space-y-2.5">

        {links.map((link) => (

          <li key={link.label}>

            <Link
              href={link.href}
              className="text-xs text-muted transition-colors hover:text-primary hover:underline"
            >

              {link.label}

            </Link>

          </li>

        ))}

      </ul>

    </nav>
  );
}

// ========================================
// 3. Main footer component
// ========================================

export default function Footer() {

  // Static release year avoids dynamic
  // rendering during Next.js prerendering.

  const year = 2026;

  return (
    <footer className="border-t border-border bg-surface">

      <div className="site-container">

        {/* ========================================
            PRIMARY FOOTER CONTENT
            ======================================== */}

        <div className="grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1.2fr]">

          {/* Brand identity */}

          <div className="space-y-4">

            <Link
              href="/"
              className="brand"
              aria-label="Señor Signature homepage"
            >

              <Image
                src="/icon.svg"
                width={38}
                height={38}
                alt=""
                className="brand-icon"
                unoptimized
              />

              <span className="brand-name">

                Señor Signature

              </span>

            </Link>

            <p className="max-w-xs font-serif text-lg leading-snug text-primary">

              Every signature deserves character.

            </p>

            <p className="max-w-xs text-xs leading-relaxed text-muted">

              A free online signature maker for creating,
              refining and exporting handwritten
              signatures directly in your browser.

            </p>

          </div>

          {/* Available tools */}

          <FooterNavigation
            title="Signature tools"
            links={TOOL_LINKS}
          />

          {/* Resources */}

          <FooterNavigation
            title="Resources"
            links={RESOURCE_LINKS}
          />

          {/* Privacy information */}

          <div className="space-y-4">

            <h2 className="font-sans text-xs font-semibold tracking-normal">

              Private by design

            </h2>

            <div className="flex items-start gap-3">

              <ShieldCheck
                size={21}
                strokeWidth={1.6}
                className="mt-0.5 shrink-0 text-success"
                aria-hidden="true"
              />

              <p className="text-xs leading-relaxed text-muted">

                Your signature is processed locally
                in your browser. Signature drawings
                are not uploaded to our servers.

              </p>

            </div>

            <Link
              href="/#privacy"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-primary hover:underline"
            >

              Learn about privacy

              <ArrowUpRight
                size={13}
                aria-hidden="true"
              />

            </Link>

          </div>

        </div>

        {/* ========================================
            SIGNATURE DISCLAIMER
            ======================================== */}

        <div className="border-t border-border py-5">

          <p className="max-w-4xl text-[11px] leading-relaxed text-muted">

            Señor Signature creates graphical
            representations of handwritten signatures.
            It does not provide cryptographic digital
            signatures, identity verification,
            document authentication or signing
            audit trails.

          </p>

        </div>

        {/* ========================================
            COPYRIGHT AND BRAND TAGLINE
            ======================================== */}

        <div className="flex flex-col gap-3 border-t border-border py-5 sm:flex-row sm:items-center sm:justify-between">

          <p className="text-[11px] text-muted">

            © {year} Señor Signature.
            All rights reserved.

          </p>

          <p className="text-[11px] font-medium text-muted">

            Draw it. Refine it. Make it yours.

          </p>

        </div>

      </div>

    </footer>
  );
}

