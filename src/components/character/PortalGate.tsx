"use client";

import { motion, useReducedMotion } from "framer-motion";
import { useEffect, useId, useMemo, useState } from "react";

import { motionDurations, motionEase, settleSpring } from "@/lib/design/motion";
import type { PortalRequest } from "@/lib/design/portal-transition";

interface PortalGateProps {
  request: PortalRequest;
  hasArrived: boolean;
  onCovered: () => void;
  onSettled: () => void;
}

const OPEN_MS = 340;
const MIN_EXPAND_MS = 420;
const COVER_NAV_MS = 280;
const PORTAL_ASPECT = 0.84;
// Base size for the cover circle before it's scaled up to cover the
// viewport. Not 1-2px: a larger base means fewer GPU raster-scale
// thresholds get crossed while it grows, so less re-rasterization mid-tween.
const COVER_BASE_PX = 100;

function coverRadius(x: number, y: number, vw: number, vh: number): number {
  const dx = Math.max(x, vw - x);
  const dy = Math.max(y, vh - y);
  return Math.ceil(Math.hypot(dx, dy)) + 12;
}

/**
 * Filter-free vortex — no feTurbulence/feDisplacementMap/feGaussianBlur (those
 * are CPU-rasterized per pixel and get recomputed every frame, which is what
 * made the gate janky). Rotating gradient ellipses read just as smooth and
 * stay compositor-cheap on every device, so this is used everywhere now.
 */
function PortalVortex() {
  const reactId = useId().replace(/:/g, "");
  const holeId = `portal-hole-${reactId}`;
  const rimId = `portal-rim-${reactId}`;
  const swirlId = `portal-swirl-${reactId}`;

  return (
    <svg className="portal-gate-svg" viewBox="0 0 200 200" aria-hidden="true">
      <defs>
        <radialGradient id={holeId} cx="46%" cy="42%" r="58%">
          <stop offset="0%" stopColor="#000000" />
          <stop offset="42%" stopColor="#031204" />
          <stop offset="72%" stopColor="#0a2a06" />
          <stop offset="100%" stopColor="#1a520c" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={rimId} cx="50%" cy="50%" r="50%">
          <stop offset="62%" stopColor="#14380a" stopOpacity="0" />
          <stop offset="78%" stopColor="#8cff14" />
          <stop offset="88%" stopColor="#f6ff6a" />
          <stop offset="94%" stopColor="#b6ff2a" />
          <stop offset="100%" stopColor="#3d8c12" stopOpacity="0.2" />
        </radialGradient>
        <linearGradient id={swirlId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#f4ff73" />
          <stop offset="22%" stopColor="#9bff18" />
          <stop offset="48%" stopColor="#1e4a0c" />
          <stop offset="70%" stopColor="#c8ff3a" />
          <stop offset="100%" stopColor="#072006" />
        </linearGradient>
      </defs>

      <g
        className="portal-vortex-ring"
        style={{ animationDuration: "1.05s" }}
      >
        <ellipse cx="100" cy="100" rx="78" ry="66" fill={`url(#${swirlId})`} />
      </g>
      <g
        className="portal-vortex-ring"
        style={{ animationDuration: "0.72s", animationDirection: "reverse" }}
      >
        <ellipse
          cx="100"
          cy="100"
          rx="70"
          ry="58"
          fill="none"
          stroke="#d8ff4a"
          strokeWidth="11"
          strokeDasharray="38 22 16 28"
          opacity="0.9"
        />
      </g>
      <ellipse cx="100" cy="100" rx="84" ry="71" fill={`url(#${rimId})`} />
      <ellipse cx="100" cy="100" rx="46" ry="38" fill={`url(#${holeId})`} />
    </svg>
  );
}

/**
 * Rick and Morty portal gun tear: lime slime oval, turbulent rim, dark hole.
 */
export function PortalGate({
  request,
  hasArrived,
  onCovered,
  onSettled,
}: PortalGateProps) {
  const prefersReducedMotion = useReducedMotion();
  const [openedTimed, setOpenedTimed] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const opened = Boolean(prefersReducedMotion) || openedTimed;
  const revealing = expanded && hasArrived;

  useEffect(() => {
    if (prefersReducedMotion) {
      return;
    }

    const handle = window.setTimeout(() => {
      setOpenedTimed(true);
    }, OPEN_MS);
    return () => window.clearTimeout(handle);
  }, [prefersReducedMotion]);

  useEffect(() => {
    if (!opened) {
      return;
    }

    const handle = window.setTimeout(
      () => {
        setExpanded(true);
      },
      prefersReducedMotion ? 1 : MIN_EXPAND_MS,
    );
    return () => window.clearTimeout(handle);
  }, [opened, prefersReducedMotion]);

  useEffect(() => {
    if (prefersReducedMotion) {
      onCovered();
      return;
    }

    if (!opened) {
      return;
    }

    const handle = window.setTimeout(onCovered, COVER_NAV_MS);
    return () => window.clearTimeout(handle);
  }, [onCovered, opened, prefersReducedMotion]);

  const geometry = useMemo(() => {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const radius = coverRadius(request.x, request.y, vw, vh);
    const openWidth = Math.max(request.rect.width * 1.55, 196);
    return {
      // Target scale for the cover circle (transform, not clip-path) to
      // fully cover the viewport from the click point.
      coverScaleX: (radius * 2) / COVER_BASE_PX,
      coverScaleY: (radius * 2 * PORTAL_ASPECT) / COVER_BASE_PX,
      openWidth,
      coverWidth: radius * 2.2,
    };
  }, [request.rect.width, request.x, request.y]);

  const vortexWidth = revealing
    ? geometry.coverWidth * 1.06
    : expanded
      ? geometry.coverWidth
      : opened
        ? geometry.openWidth
        : 36;
  const vortexRaster = Math.min(geometry.coverWidth, 560);
  const vortexScale = vortexWidth / vortexRaster;

  return (
    <>
      <div className="fixed inset-0 z-[99] cursor-wait" />
      <motion.div
        aria-hidden="true"
        className={
          prefersReducedMotion
            ? "fixed inset-0 z-[100] bg-void"
            : "portal-cover-circle z-[100] bg-void"
        }
        style={
          prefersReducedMotion
            ? undefined
            : {
                top: request.y,
                left: request.x,
                width: COVER_BASE_PX,
                height: COVER_BASE_PX,
              }
        }
        initial={
          prefersReducedMotion
            ? { opacity: 0 }
            : { scaleX: 0, scaleY: 0, opacity: 1 }
        }
        animate={
          prefersReducedMotion
            ? { opacity: revealing ? 0 : 1 }
            : {
                scaleX: opened ? geometry.coverScaleX : 0,
                scaleY: opened ? geometry.coverScaleY : 0,
                opacity: revealing ? 0 : 1,
              }
        }
        transition={
          revealing || prefersReducedMotion
            ? { duration: motionDurations.reveal, ease: motionEase.shift }
            : opened
              ? settleSpring
              : { duration: 0 }
        }
        onAnimationComplete={() => {
          if (revealing) {
            onSettled();
          }
        }}
      />

      {prefersReducedMotion ? null : (
        <>
          <motion.div
            aria-hidden="true"
            className="portal-gate z-[101]"
            style={{
              top: request.y,
              left: request.x,
              width: vortexRaster,
              height: vortexRaster * PORTAL_ASPECT,
            }}
            initial={{ scale: 36 / vortexRaster, opacity: 0 }}
            animate={{
              scale: vortexScale,
              opacity: revealing ? 0 : 1,
            }}
            transition={
              revealing
                ? { duration: motionDurations.reveal, ease: motionEase.shift }
                : settleSpring
            }
          >
            <PortalVortex />
          </motion.div>

          <motion.div
            aria-hidden="true"
            className="pointer-events-none fixed top-0 left-0 z-[102] overflow-hidden rounded-card bg-orbit will-change-transform"
            style={{
              width: request.rect.width,
              height: request.rect.height,
              transformOrigin: "top left",
            }}
            initial={{
              x: request.rect.left,
              y: request.rect.top,
              scaleX: 1,
              scaleY: 1,
              opacity: 1,
              rotate: 0,
              borderRadius: 12,
            }}
            animate={{
              x: request.x - 28,
              y: request.y - 28,
              scaleX:
                (56 / Math.max(request.rect.width, 1)) * (opened ? 0.2 : 1),
              scaleY:
                (56 / Math.max(request.rect.height, 1)) * (opened ? 0.2 : 1),
              opacity: opened ? 0 : 1,
              rotate: opened ? 42 : 0,
              borderRadius: opened ? 999 : 12,
            }}
            transition={settleSpring}
          >
            {/* Decorative clone — the real image lives on the destination. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={request.src} alt="" className="size-full object-cover" />
          </motion.div>
        </>
      )}

      <span className="sr-only" role="status">
        Crossing into another dimension
      </span>
    </>
  );
}
