"use client";

import Link from "next/link";
import { useEffect } from "react";

import { RouteTitle } from "@/components/a11y/RouteTitle";
import { PortalArrival } from "@/components/character/PortalArrival";
import { Button } from "@/components/ui/Button";

interface CharacterErrorPageProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function CharacterErrorPage({
  error,
  reset,
}: CharacterErrorPageProps) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="mx-auto min-h-screen w-full max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      <PortalArrival />
      <Link
        href="/"
        className="mb-6 inline-flex font-sans text-[13px] leading-4 font-semibold tracking-[0.01em] text-nebula transition-colors duration-[var(--motion-snap)] ease-[var(--ease-snap)] hover:text-signal focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-portal"
      >
        ← Back to characters
      </Link>
      <section
        className="rounded-overlay border border-dead/30 bg-orbit p-8 text-center shadow-[var(--shadow-modal)]"
        role="alert"
      >
        <p className="font-sans text-[12px] leading-4 font-medium tracking-[0.04em] text-dead uppercase">
          Signal lost
        </p>
        <RouteTitle className="mt-3 font-display text-2xl leading-8 font-semibold tracking-[-0.02em] text-signal">
          We had this citizen on the scanner, then we didn&apos;t
        </RouteTitle>
        <p className="mx-auto mt-3 max-w-md font-sans text-[15px] leading-6 text-nebula">
          The connection dropped before the file finished resolving. The citizen
          probably still exists. Probably.
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <Button onClick={reset}>Retry scan</Button>
          <Link
            href="/"
            className="inline-flex min-h-9 items-center justify-center gap-2 rounded-control border border-line bg-orbit px-3 py-2 font-sans text-[13px] leading-4 font-semibold tracking-[0.01em] text-signal transition-[background-color,border-color,color] duration-[var(--motion-snap)] ease-[var(--ease-snap)] hover:bg-orbit-elevated focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-portal"
          >
            Back to characters
          </Link>
        </div>
      </section>
    </main>
  );
}
