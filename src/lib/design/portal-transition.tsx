"use client";

import { useRouter } from "next/navigation";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";

import { PortalGate } from "@/components/character/PortalGate";

const ARRIVAL_TIMEOUT_MS = 6000;

export interface PortalSourceRect {
  top: number;
  left: number;
  width: number;
  height: number;
}

export interface PortalRequest {
  x: number;
  y: number;
  src: string;
  rect: PortalSourceRect;
  href: string;
}

interface PortalContextValue {
  beginPortalTransition: (request: PortalRequest) => void;
  notifyPortalArrival: () => void;
}

const PortalContext = createContext<PortalContextValue | null>(null);

export function prefetchPortalGate() {
  void import("@/components/character/PortalGate");
}

function freezeOutgoingPage(
  source: HTMLElement,
  host: HTMLElement,
): void {
  host.replaceChildren();
  const clone = source.cloneNode(true) as HTMLElement;
  clone.setAttribute("aria-hidden", "true");
  clone.querySelectorAll("[id]").forEach((element) => {
    element.removeAttribute("id");
  });
  clone.style.marginTop = `-${String(window.scrollY)}px`;
  clone.style.marginLeft = `-${String(window.scrollX)}px`;
  host.append(clone);
}

/**
 * Dimensional gate over ordinary client navigation — not a route modal.
 * The destination loads immediately under a frozen copy of the grid so the
 * void clip never reveals the details route early, and the tear still waits
 * for `notifyPortalArrival()` instead of fading onto a loading skeleton.
 */
export function PortalTransitionProvider({
  children,
}: {
  children: ReactNode;
}) {
  const router = useRouter();
  const [request, setRequest] = useState<PortalRequest | null>(null);
  const [arrived, setArrived] = useState(false);
  const [frozen, setFrozen] = useState(false);
  const arrivalTimeoutRef = useRef<number | null>(null);
  const inFlightRef = useRef(false);
  const surfaceRef = useRef<HTMLDivElement>(null);
  const freezeHostRef = useRef<HTMLDivElement>(null);

  const clearFreeze = useCallback(() => {
    freezeHostRef.current?.replaceChildren();
    setFrozen(false);
  }, []);

  const beginPortalTransition = useCallback(
    (next: PortalRequest) => {
      if (inFlightRef.current) {
        return;
      }

      const surface = surfaceRef.current;
      const freezeHost = freezeHostRef.current;
      if (surface && freezeHost) {
        freezeOutgoingPage(surface, freezeHost);
      }

      inFlightRef.current = true;
      setArrived(false);
      setFrozen(true);
      setRequest(next);
      router.push(next.href);
    },
    [router],
  );

  const notifyPortalArrival = useCallback(() => {
    setArrived(true);
  }, []);

  const handleSettled = useCallback(() => {
    inFlightRef.current = false;
    clearFreeze();
    setRequest(null);
    setArrived(false);
  }, [clearFreeze]);

  useEffect(() => {
    if (!request || arrived) {
      return;
    }

    arrivalTimeoutRef.current = window.setTimeout(() => {
      setArrived(true);
    }, ARRIVAL_TIMEOUT_MS);

    return () => {
      if (arrivalTimeoutRef.current !== null) {
        window.clearTimeout(arrivalTimeoutRef.current);
      }
    };
  }, [request, arrived]);

  return (
    <PortalContext.Provider
      value={{ beginPortalTransition, notifyPortalArrival }}
    >
      <div ref={surfaceRef} className={frozen ? "invisible" : undefined}>
        {children}
      </div>
      <div
        ref={freezeHostRef}
        aria-hidden="true"
        className={`pointer-events-none fixed inset-0 z-[98] overflow-hidden${frozen ? " bg-void" : ""}`}
      />
      {request ? (
        <PortalGate
          request={request}
          hasArrived={arrived}
          onCovered={clearFreeze}
          onSettled={handleSettled}
        />
      ) : null}
    </PortalContext.Provider>
  );
}

export function usePortalTransition() {
  const ctx = useContext(PortalContext);
  if (!ctx) {
    throw new Error(
      "usePortalTransition must be used within PortalTransitionProvider",
    );
  }
  return ctx;
}

export function useOptionalPortalArrival() {
  return useContext(PortalContext)?.notifyPortalArrival;
}
