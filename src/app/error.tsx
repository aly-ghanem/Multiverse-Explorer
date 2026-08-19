"use client";

import { useEffect } from "react";

import { RouteTitle } from "@/components/a11y/RouteTitle";
import { PortalArrival } from "@/components/character/PortalArrival";
import { Button } from "@/components/ui/Button";

interface ErrorPageProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function ErrorPage({ error, reset }: ErrorPageProps) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="grid min-h-screen place-items-center px-4">
      <PortalArrival />
      <section
        className="w-full max-w-lg rounded-overlay border border-dead/30 bg-orbit p-8 text-center shadow-[var(--shadow-modal)]"
        role="alert"
      >
        <p className="font-sans text-[12px] leading-4 font-medium tracking-[0.04em] text-dead uppercase">
          Critical fault
        </p>
        <RouteTitle className="mt-3 font-display text-2xl leading-8 font-semibold tracking-[-0.02em] text-signal">
          The console just gave up
        </RouteTitle>
        <p className="mt-3 font-sans text-[15px] leading-6 text-nebula">
          Something broke harder than a bad fetch. Reboot the console — it will
          act like this never happened.
        </p>
        <Button className="mt-6" onClick={reset}>
          Reboot console
        </Button>
      </section>
    </main>
  );
}
