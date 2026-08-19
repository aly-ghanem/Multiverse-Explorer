"use client";

import { useEffect } from "react";

import { useOptionalPortalArrival } from "@/lib/design/portal-transition";

/** Signals that real destination content (or its error state) has mounted. */
export function PortalArrival() {
  const notifyPortalArrival = useOptionalPortalArrival();

  useEffect(() => {
    notifyPortalArrival?.();
  }, [notifyPortalArrival]);

  return null;
}
