import React, { useEffect, useRef, useState } from 'react';

interface SplashScreenProps {
  onComplete: () => void;
}

export const SplashScreen: React.FC<SplashScreenProps> = ({ onComplete }) => {
  const [fading, setFading] = useState(false);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const holdDurationMs = prefersReducedMotion ? 900 : 1200;
    const fadeDurationMs = prefersReducedMotion ? 0 : 300;

    let fadeTimer: ReturnType<typeof setTimeout> | undefined;
    const showTimer = setTimeout(() => {
      if (fadeDurationMs === 0) {
        onCompleteRef.current();
        return;
      }
      setFading(true);
      fadeTimer = setTimeout(() => {
        onCompleteRef.current();
      }, fadeDurationMs);
    }, holdDurationMs);

    return () => {
      clearTimeout(showTimer);
      if (fadeTimer !== undefined) {
        clearTimeout(fadeTimer);
      }
    };
  }, []);

  return (
    <div
      data-testid="splash-screen"
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden bg-[#347A6B] transition-opacity duration-300 ease-out motion-reduce:transition-none ${
        fading ? 'opacity-0' : 'opacity-100'
      }`}
    >
      {/* Decorative concentric arcs matching the visual composition */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -right-24 h-96 w-96 md:h-[460px] md:w-[460px] md:-top-36 md:-right-36 lg:h-[540px] lg:w-[540px] rounded-full border-4 border-white/20"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-40 -right-40 h-[480px] w-[480px] md:h-[600px] md:w-[600px] md:-top-52 md:-right-52 lg:h-[700px] lg:w-[700px] rounded-full border-4 border-white/10"
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-32 -left-32 h-[420px] w-[420px] md:h-[500px] md:w-[500px] md:-bottom-40 md:-left-40 lg:h-[580px] lg:w-[580px] rounded-full border-4 border-white/20"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-52 -left-52 h-[520px] w-[520px] md:h-[640px] md:w-[640px] md:-bottom-60 md:-left-60 lg:h-[740px] lg:w-[740px] rounded-full border-4 border-white/10"
      />

      {/* Center Branding — exclusively using the official project SVG logo */}
      <div className="coram-splash-brand relative z-10 flex flex-col items-center px-6">
        <img
          src="/assets/aistudio/App-logo_83c67dbf.svg"
          alt="Coram+"
          className="h-16 sm:h-20 w-auto object-contain brightness-0 invert select-none"
        />
        <p className="mt-4 text-sm font-light tracking-wide text-white/85">
          Cuidado e autonomia
        </p>
      </div>
    </div>
  );
};
