"use client";

import { useEffect, useRef } from "react";

const AUDIO_SRC = "/portal-intro.mp3";
// Noticeable but not overpowering — tweak this single constant to retune.
const INTRO_VOLUME = 0.35;

const INTERACTION_EVENTS = [
  "pointerdown",
  "click",
  "keydown",
  "touchstart",
] as const;

/**
 * Fire-and-forget application intro sound.
 *
 * Browsers block autoplay-with-sound until the page has user engagement, so
 * `play()` is attempted immediately and, if the browser rejects it (an
 * expected `NotAllowedError`, not a bug), we arm a one-time listener for the
 * user's first interaction and retry then. Everything is scoped to this
 * component, keyed off refs, and mounted once at the root layout — it never
 * touches Providers, routing, or the portal transition, and a missing or
 * failing audio file simply leaves the app silent.
 */
export function AppIntroSound() {
  const startedRef = useRef(false);

  useEffect(() => {
    if (startedRef.current) {
      return;
    }
    startedRef.current = true;

    const audio = new Audio();
    audio.preload = "metadata";
    audio.volume = INTRO_VOLUME;
    audio.src = AUDIO_SRC;

    const controller = new AbortController();

    const armInteractionFallback = () => {
      const onFirstInteraction = () => {
        controller.abort();
        void audio.play().catch(() => {
          // Still blocked or the file failed to load — audio is a
          // non-essential enhancement, so fail silently.
        });
      };

      for (const eventName of INTERACTION_EVENTS) {
        window.addEventListener(eventName, onFirstInteraction, {
          once: true,
          passive: true,
          signal: controller.signal,
        });
      }
    };

    audio.play().catch(armInteractionFallback);

    return () => {
      controller.abort();
      audio.pause();
      startedRef.current = false;
    };
  }, []);

  return null;
}
