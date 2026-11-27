import { useEffect } from 'react';

interface SavedScrollStyles {
  scrollY: number;
  htmlOverflow: string;
  htmlOverscrollBehavior: string;
  bodyOverflow: string;
  bodyPosition: string;
  bodyTop: string;
  bodyLeft: string;
  bodyRight: string;
  bodyWidth: string;
  bodyOverscrollBehavior: string;
}

let activeLockCount = 0;
let savedStyles: SavedScrollStyles | null = null;

function acquireBodyScrollLock() {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return;
  }

  activeLockCount += 1;
  if (activeLockCount > 1) {
    return;
  }

  const html = document.documentElement;
  const body = document.body;
  const scrollY = window.scrollY || window.pageYOffset || 0;

  savedStyles = {
    scrollY,
    htmlOverflow: html.style.overflow,
    htmlOverscrollBehavior: html.style.overscrollBehavior,
    bodyOverflow: body.style.overflow,
    bodyPosition: body.style.position,
    bodyTop: body.style.top,
    bodyLeft: body.style.left,
    bodyRight: body.style.right,
    bodyWidth: body.style.width,
    bodyOverscrollBehavior: body.style.overscrollBehavior,
  };

  html.style.overflow = 'hidden';
  html.style.overscrollBehavior = 'none';
  body.style.overflow = 'hidden';
  body.style.position = 'fixed';
  body.style.top = `-${scrollY}px`;
  body.style.left = '0';
  body.style.right = '0';
  body.style.width = '100%';
  body.style.overscrollBehavior = 'none';
}

function releaseBodyScrollLock() {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return;
  }

  if (activeLockCount <= 0) {
    return;
  }

  activeLockCount -= 1;
  if (activeLockCount > 0 || !savedStyles) {
    return;
  }

  const html = document.documentElement;
  const body = document.body;
  const {
    scrollY,
    htmlOverflow,
    htmlOverscrollBehavior,
    bodyOverflow,
    bodyPosition,
    bodyTop,
    bodyLeft,
    bodyRight,
    bodyWidth,
    bodyOverscrollBehavior,
  } = savedStyles;

  savedStyles = null;

  html.style.overflow = htmlOverflow;
  html.style.overscrollBehavior = htmlOverscrollBehavior;
  body.style.overflow = bodyOverflow;
  body.style.position = bodyPosition;
  body.style.top = bodyTop;
  body.style.left = bodyLeft;
  body.style.right = bodyRight;
  body.style.width = bodyWidth;
  body.style.overscrollBehavior = bodyOverscrollBehavior;

  window.scrollTo(0, scrollY);
}

/**
 * Locks viewport background scrolling while a modal is open and reliably restores
 * both styles and exact vertical scroll position when all locking modals close.
 */
export function useBodyScrollLock(isLocked: boolean = true) {
  useEffect(() => {
    if (!isLocked) return;
    acquireBodyScrollLock();
    return () => {
      releaseBodyScrollLock();
    };
  }, [isLocked]);
}
