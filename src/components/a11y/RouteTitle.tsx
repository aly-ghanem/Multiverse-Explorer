"use client";

import { useEffect, useRef, type ReactNode } from "react";

import { cn } from "@/lib/utils/cn";

interface RouteTitleProps {
  children: ReactNode;
  className: string;
}

/**
 * Moves keyboard/screen-reader focus to the page title after navigation
 * without changing layout. `preventScroll` keeps the current visual offset.
 */
export function RouteTitle({ children, className }: RouteTitleProps) {
  const ref = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    ref.current?.focus({ preventScroll: true });
  }, []);

  return (
    <h1 ref={ref} tabIndex={-1} className={cn("outline-none", className)}>
      {children}
    </h1>
  );
}
