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

function coverRadius(x: number, y: number, vw: number, vh: number): number {
  const dx = Math.max(x, vw - x);
  const dy = Math.max(y, vh - y);
  return Math.ceil(Math.hypot(dx, dy)) + 12;
}

function PortalVortex() {
  const reactId = useId().replace(/:/g, "");
  const gooId = `portal-goo-${reactId}`;
  const glowId = `portal-glow-${reactId}`;
  const holeId = `portal-hole-${reactId}`;
  const rimId = `portal-rim-${reactId}`;
  const swirlId = `portal-swirl-${reactId}`;

  return (
    <svg className="portal-gate-svg" viewBox="0 0 200 200" aria-hidden="true">
      <defs>
        <filter id={gooId} x="-24%" y="-24%" width="148%" height="148%">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.016"
            numOctaves="3"
            seed="4"
            result="noise"
          >
            <animate
              attributeName="baseFrequency"
              values="0.012;0.024;0.012"
              dur="1.4s"
              repeatCount="indefinite"
            />
          </feTurbulence>
          <feDisplacementMap
            in="SourceGraphic"
            in2="noise"
            scale="18"
            xChannelSelector="R"
            yChannelSelector="G"
          />
        </filter>
        <filter id={glowId} x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="6" />
        </filter>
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

      <ellipse
        cx="100"
        cy="100"
        rx="92"
        ry="78"
        fill="#97f53c"
        opacity="0.28"
        filter={`url(#${glowId})`}
      />

      <g filter={`url(#${gooId})`}>
        <g>
          <animateTransform
            attributeName="transform"
            type="rotate"
            from="0 100 100"
            to="360 100 100"
            dur="1.05s"
            repeatCount="indefinite"
          />
          <ellipse
            cx="100"
            cy="100"
            rx="78"
            ry="66"
            fill={`url(#${swirlId})`}
          />
        </g>
        <g>
          <animateTransform
            attributeName="transform"
            type="rotate"
            from="360 100 100"
            to="0 100 100"
            dur="0.72s"
            repeatCount="indefinite"
          />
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
        <g>
          <animateTransform
            attributeName="transform"
            type="rotate"
            from="0 100 100"
            to="-360 100 100"
            dur="1.55s"
            repeatCount="indefinite"
          />
          <ellipse
            cx="100"
            cy="100"
            rx="58"
            ry="48"
            fill="none"
            stroke="#245c10"
            strokeWidth="16"
            strokeDasharray="24 18 40 14"
            opacity="0.85"
          />
        </g>
        <ellipse cx="100" cy="100" rx="84" ry="71" fill={`url(#${rimId})`} />
        <ellipse cx="100" cy="100" rx="46" ry="38" fill={`url(#${holeId})`} />
      </g>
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
    const origin = `${String(request.x)}px ${String(request.y)}px`;
    const openWidth = Math.max(request.rect.width * 1.55, 196);
    return {
      startClip: `ellipse(0px ${String(0 * PORTAL_ASPECT)}px at ${origin})`,
      endClip: `ellipse(${String(radius)}px ${String(radius * PORTAL_ASPECT)}px at ${origin})`,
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
        className="fixed inset-0 z-[100] bg-void"
        initial={
          prefersReducedMotion
            ? { opacity: 0 }
            : { clipPath: geometry.startClip, opacity: 1 }
        }
        animate={
          prefersReducedMotion
            ? { opacity: revealing ? 0 : 1 }
            : {
                clipPath: opened ? geometry.endClip : geometry.startClip,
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
