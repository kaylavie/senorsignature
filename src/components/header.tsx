
"use client";

import { useState } from "react";
import Link from "next/link";

import {
  Signature,
  Menu,
  X,
  ChevronDown,
  ShieldCheck,
} from "lucide-react";

// ========================================
// 1. Navigation configuration
// ========================================

const tools = [
  {
    label: "Signature Maker",
    href: "/#signature-maker",
    description: "Draw and refine your signature.",
    available: true,
  },
  {
    label: "Initials Maker",
    href: "/initials-maker",
    description: "Create handwritten initials.",
    available: false,
  },
  {
    label: "Background Remover",
    href: "/signature-background-remover",
    description: "Remove unwanted image backgrounds.",
    available: false,
  },
  {
    label: "Signature Converter",
    href: "/signature-converter",
    description: "Convert signatures to PNG or SVG.",
    available: false,
  },
  {
    label: "Phone Signature",
    href: "/phone-signature",
    description: "Draw on your phone and transfer.",
    available: false,
  },
];

// ========================================
// 2. Header component
// ========================================

export default function Header() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [toolsOpen, setToolsOpen] = useState(false);

  function closeMenus() {
    setMobileOpen(false);
    setToolsOpen(false);
  }

  return (
    <header className="relative z-50 border-b border-border bg-surface">
      <div className="site-container">

        <div className="flex h-[var(--header-height)] items-center justify-between gap-6">

          {/* Brand */}

          <Link
            href="/"
            onClick={closeMenus}
            className="flex shrink-0 items-center gap-3"
            aria-label="Señor Signature homepage"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary text-white">
              <Signature size={24} strokeWidth={1.6} />
            </div>

            <span className="font-serif text-xl font-semibold tracking-tight">
              Señor Signature
            </span>
          </Link>

          {/* Desktop navigation */}

          <nav
            aria-label="Main navigation"
            className="hidden items-center gap-7 md:flex"
          >
            <Link
              href="/#signature-maker"
              className="text-sm font-medium transition-colors hover:text-primary"
            >
              Signature Maker
            </Link>

            {/* Tools dropdown */}

            <div
              className="relative"
              onKeyDown={(event) => {
                if (event.key === "Escape") {
                  setToolsOpen(false);
                  event.currentTarget
                    .querySelector("button")
                    ?.focus();
                }
              }}
              onBlur={(event) => {
                if (
                  !event.currentTarget.contains(
                    event.relatedTarget
                  )
                ) {
                  setToolsOpen(false);
                }
              }}
            >
              <button
                type="button"
                aria-expanded={toolsOpen}
                aria-controls="desktop-tools"
                onClick={() => setToolsOpen(!toolsOpen)}
                className="flex items-center gap-1.5 text-sm font-medium"
              >
                Tools

                <ChevronDown
                  size={14}
                  className={`transition-transform ${
                    toolsOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              {toolsOpen && (
                <div
                  id="desktop-tools"
                  className="absolute right-0 top-full mt-4 w-80 rounded-xl border border-border bg-surface p-2 shadow-lg"
                >
                  <div className="px-3 py-2 text-xs font-semibold uppercase tracking-wider text-muted">
                    Signature tools
                  </div>

                  {tools.map((tool) => {
                    const content = (
                      <>
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-medium">
                            {tool.label}
                          </span>

                          {!tool.available && (
                            <span className="rounded-full bg-surface-muted px-2 py-0.5 text-[10px] text-muted">
                              Coming soon
                            </span>
                          )}
                        </div>

                        <p className="mt-1 text-xs text-muted">
                          {tool.description}
                        </p>
                      </>
                    );

                    return tool.available ? (
                      <Link
                        key={tool.href}
                        href={tool.href}
                        onClick={closeMenus}
                        className="block rounded-lg px-3 py-3 hover:bg-surface-muted"
                      >
                        {content}
                      </Link>
                    ) : (
                      <div
                        key={tool.href}
                        className="rounded-lg px-3 py-3 opacity-60"
                      >
                        {content}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <Link
              href="/#how-it-works"
              className="text-sm font-medium transition-colors hover:text-primary"
            >
              How it works
            </Link>
          </nav>

          {/* Privacy indicator */}

          <div className="hidden items-center gap-2 text-xs text-muted lg:flex">
            <ShieldCheck size={16} className="text-success" />
            Private by design
          </div>

          {/* Mobile menu toggle */}

          <button
            type="button"
            aria-label={
              mobileOpen
                ? "Close navigation"
                : "Open navigation"
            }
            aria-expanded={mobileOpen}
            aria-controls="mobile-navigation"
            onClick={() => setMobileOpen(!mobileOpen)}
            className="btn-icon md:hidden"
          >
            {mobileOpen ? (
              <X size={22} />
            ) : (
              <Menu size={22} />
            )}
          </button>

        </div>

        {/* Mobile navigation */}

        {mobileOpen && (
          <nav
            id="mobile-navigation"
            aria-label="Mobile navigation"
            className="border-t border-border py-4 md:hidden"
          >
            <Link
              href="/#signature-maker"
              onClick={closeMenus}
              className="block rounded-lg px-3 py-3 text-sm font-medium hover:bg-surface-muted"
            >
              Signature Maker
            </Link>

            <Link
              href="/#how-it-works"
              onClick={closeMenus}
              className="block rounded-lg px-3 py-3 text-sm font-medium hover:bg-surface-muted"
            >
              How it works
            </Link>

            <div className="my-3 border-t border-border" />

            <div className="px-3 py-2 text-xs font-semibold uppercase tracking-wider text-muted">
              Upcoming tools
            </div>

            {tools
              .filter((tool) => !tool.available)
              .map((tool) => (
                <div
                  key={tool.href}
                  className="flex items-center justify-between gap-2 px-3 py-3 text-sm text-muted"
                >
                  {tool.label}

                  <span className="text-[10px]">
                    Coming soon
                  </span>
                </div>
              ))}

            <div className="mt-4 flex items-center gap-2 border-t border-border px-3 pt-4 text-xs text-muted">
              <ShieldCheck
                size={16}
                className="text-success"
              />
              Private by design
            </div>
          </nav>
        )}

      </div>
    </header>
  );
}

