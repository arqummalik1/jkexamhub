"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { Download, Share, X } from "lucide-react";

const SEEN_KEY = "jkexamhub_a2hs_seen_v1";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

let firstVisitEligible: boolean | null = null;
let hiddenForSession = false;
const listeners = new Set<() => void>();

function subscribeVisibility(cb: () => void) {
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
  };
}

function emitVisibility() {
  listeners.forEach((fn) => fn());
}

function getInstallPromptVisible(): boolean {
  if (hiddenForSession || typeof window === "undefined") return false;
  if (firstVisitEligible !== null) return firstVisitEligible;

  try {
    const standalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      Boolean((window.navigator as Navigator & { standalone?: boolean }).standalone);
    const seen = window.localStorage.getItem(SEEN_KEY) === "1";
    firstVisitEligible = !standalone && !seen;
  } catch {
    firstVisitEligible = false;
  }
  return firstVisitEligible;
}

function subscribeEmpty() {
  return () => {};
}

function getIsIos(): boolean {
  if (typeof navigator === "undefined") return false;
  return /iphone|ipad|ipod/i.test(navigator.userAgent);
}

/**
 * Mobile-only single-exposure "Add to Home Screen / Install Web App" prompt.
 * Persists seen state on first display so each user only sees it once.
 */
export function MobileInstallPrompt() {
  const visible = useSyncExternalStore(
    subscribeVisibility,
    getInstallPromptVisible,
    () => false
  );
  const isIos = useSyncExternalStore(subscribeEmpty, getIsIos, () => false);
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [showIosGuide, setShowIosGuide] = useState(false);

  const closeForever = () => {
    hiddenForSession = true;
    try {
      window.localStorage.setItem(SEEN_KEY, "1");
    } catch {
      // ignore storage quota
    }
    emitVisibility();
  };

  useEffect(() => {
    if (!visible) return;
    // Mark immediately in localStorage so it never reappears on next visit/reload.
    try {
      window.localStorage.setItem(SEEN_KEY, "1");
    } catch {
      // ignore
    }

    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };
    const onInstalled = () => {
      closeForever();
    };
    window.addEventListener("beforeinstallprompt", onBeforeInstall);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onBeforeInstall);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, [visible]);

  if (!visible) return null;

  const handleInstallClick = async () => {
    if (deferredPrompt) {
      try {
        await deferredPrompt.prompt();
        await deferredPrompt.userChoice;
      } catch {
        // ignore user abort
      }
      closeForever();
      return;
    }
    setShowIosGuide(true);
  };

  return (
    <div
      role="region"
      aria-label="Install JKExamHub web app"
      className="fixed bottom-[4.75rem] inset-x-3 z-40 lg:hidden"
    >
      <div className="glass-sheet mx-auto max-w-md rounded-[22px] p-3.5">
        <div className="flex items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[12px] bg-[var(--ink)] text-white dark:bg-[var(--accent)]">
              <span className="font-[family-name:var(--font-jakarta)] text-xs font-bold tracking-tight">
                JK
              </span>
            </div>
            <div className="min-w-0">
              <div className="truncate text-[13px] font-semibold text-[var(--ink)]">
                Add JKExamHub to Home Screen
              </div>
              <div className="truncate text-[11px] font-normal text-[var(--muted)]">
                One-tap access to J&amp;K alerts &amp; PDFs
              </div>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            {!showIosGuide && (
              <button
                type="button"
                onClick={handleInstallClick}
                className="inline-flex min-h-[34px] items-center gap-1.5 rounded-full bg-[var(--ink)] px-3.5 py-1.5 text-[11px] font-semibold text-white transition hover:bg-[var(--accent)] dark:bg-[var(--accent)]"
              >
                <Download className="h-3.5 w-3.5" />
                Install
              </button>
            )}
            <button
              type="button"
              onClick={closeForever}
              aria-label="Dismiss install prompt"
              className="flex h-8 w-8 items-center justify-center rounded-full text-[var(--muted)] transition hover:bg-[var(--surface-subtle)] hover:text-[var(--ink)]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {showIosGuide && (
          <div className="mt-2.5 flex items-center justify-between gap-2 rounded-[14px] bg-[var(--surface-subtle)] px-3 py-2 text-[11px] text-[var(--ink-2)]">
            <span className="inline-flex items-center gap-1.5">
              <Share className="h-3.5 w-3.5 shrink-0 text-[var(--accent)]" />
              {isIos
                ? 'Tap Safari Share (↑) then select "Add to Home Screen".'
                : 'Open browser menu (⋮) and choose "Add to Home screen" / "Install app".'}
            </span>
            <button
              type="button"
              onClick={closeForever}
              className="shrink-0 rounded-full bg-[var(--surface)] px-2.5 py-1 font-semibold text-[var(--ink)]"
            >
              Got it
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
