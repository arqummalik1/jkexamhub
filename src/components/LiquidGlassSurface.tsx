"use client";

import dynamic from "next/dynamic";
import { useRef, useSyncExternalStore } from "react";

let glassReady = false;
const readyListeners = new Set<() => void>();

const LiquidGlass = dynamic(
  () =>
    import("liquid-glass-react").then((mod) => {
      glassReady = true;
      readyListeners.forEach((fn) => fn());
      return mod;
    }),
  {
    ssr: false,
    loading: () => null,
  }
);

function subscribeEmpty() {
  return () => {};
}

function subscribeReady(cb: () => void) {
  readyListeners.add(cb);
  return () => {
    readyListeners.delete(cb);
  };
}

function subscribeTheme(cb: () => void) {
  window.addEventListener("jk-theme-change", cb);
  return () => window.removeEventListener("jk-theme-change", cb);
}

function getIsDark(): boolean {
  return document.documentElement.classList.contains("dark");
}

/**
 * Hydration-safe wrapper around rdev/liquid-glass-react.
 * Renders crisp Apple-style CSS glass synchronously during SSR and dynamic chunk loading
 * (eliminating any blank flash), then upgrades seamlessly to live Liquid Glass refraction.
 */
export function LiquidGlassCapsule({
  children,
  className = "",
  wrapperClassName = "",
  cornerRadius = 999,
  padding = "10px 18px",
  displacementScale = 44,
  blurAmount = 0.08,
  saturation = 150,
  elasticity = 0.16,
  aberrationIntensity = 1.6,
  onClick,
}: {
  children: React.ReactNode;
  className?: string;
  wrapperClassName?: string;
  cornerRadius?: number;
  padding?: string;
  displacementScale?: number;
  blurAmount?: number;
  saturation?: number;
  elasticity?: number;
  aberrationIntensity?: number;
  onClick?: () => void;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mounted = useSyncExternalStore(
    subscribeEmpty,
    () => true,
    () => false
  );
  const ready = useSyncExternalStore(
    subscribeReady,
    () => glassReady,
    () => false
  );
  const isDark = useSyncExternalStore(subscribeTheme, getIsDark, () => false);

  return (
    <div
      ref={containerRef}
      className={`jk-liquid-glass relative inline-flex items-center justify-center ${wrapperClassName}`}
    >
      {/* Invisible footprint keeps exact layout geometry since LiquidGlass positions absolutely at 50%/50% */}
      <div
        aria-hidden="true"
        className="invisible pointer-events-none select-none"
        style={{ padding }}
      >
        {children}
      </div>

      {(!mounted || !ready) && (
        <div
          onClick={onClick}
          style={{ padding, borderRadius: `${cornerRadius}px` }}
          className={`glass-nav absolute inset-0 flex items-center justify-center ${className}`}
        >
          {children}
        </div>
      )}

      {mounted && (
        <LiquidGlass
          mouseContainer={containerRef}
          overLight={!isDark}
          cornerRadius={cornerRadius}
          padding={padding}
          displacementScale={displacementScale}
          blurAmount={blurAmount}
          saturation={saturation}
          aberrationIntensity={aberrationIntensity}
          elasticity={elasticity}
          mode="standard"
          onClick={onClick}
          className={className}
          style={{
            position: "absolute",
            top: "50%",
            left: "50%",
          }}
        >
          <div className="font-sans text-sm text-slate-900 dark:text-white">
            {children}
          </div>
        </LiquidGlass>
      )}
    </div>
  );
}
