"use client";

import { useCallback, useRef, useState } from "react";

const REVEAL_OPTIONS: IntersectionObserverInit = {
  rootMargin: "0px 0px -8% 0px",
  threshold: 0.08,
};

const observed = new Map<Element, () => void>();
let sharedObserver: IntersectionObserver | null = null;

function getSharedObserver(): IntersectionObserver {
  if (!sharedObserver) {
    sharedObserver = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) {
          continue;
        }

        const notify = observed.get(entry.target);
        if (!notify) {
          continue;
        }

        notify();
        sharedObserver?.unobserve(entry.target);
        observed.delete(entry.target);
      }

      if (observed.size === 0) {
        sharedObserver?.disconnect();
        sharedObserver = null;
      }
    }, REVEAL_OPTIONS);
  }

  return sharedObserver;
}

/**
 * Reveals an element once it enters the viewport. All cards share one
 * IntersectionObserver. Reduced-motion users are marked visible immediately
 * and never observe.
 */
export function useViewportReveal<T extends Element>() {
  const [isRevealed, setIsRevealed] = useState(false);
  const revealedRef = useRef(false);
  const cleanupRef = useRef<(() => void) | null>(null);

  const ref = useCallback((node: T | null) => {
    cleanupRef.current?.();
    cleanupRef.current = null;

    if (!node || revealedRef.current) {
      return;
    }

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      revealedRef.current = true;
      setIsRevealed(true);
      return;
    }

    const reveal = () => {
      revealedRef.current = true;
      setIsRevealed(true);
    };

    observed.set(node, reveal);
    getSharedObserver().observe(node);

    cleanupRef.current = () => {
      observed.delete(node);
      sharedObserver?.unobserve(node);
      if (observed.size === 0) {
        sharedObserver?.disconnect();
        sharedObserver = null;
      }
    };
  }, []);

  return { ref, isRevealed };
}
