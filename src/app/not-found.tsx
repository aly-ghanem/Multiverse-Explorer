import Link from "next/link";

import { RouteTitle } from "@/components/a11y/RouteTitle";

export default function NotFound() {
  return (
    <main className="grid min-h-screen place-items-center px-4">
      <section
        className="w-full max-w-lg rounded-overlay border border-dead/30 bg-orbit p-8 text-center shadow-[var(--shadow-modal)]"
        role="alert"
      >
        <p className="font-sans text-[12px] leading-4 font-medium tracking-[0.04em] text-dead uppercase">
          Coordinates invalid
        </p>
        <RouteTitle className="mt-3 font-display text-2xl leading-8 font-semibold tracking-[-0.02em] text-signal">
          This dimension has no such page
        </RouteTitle>
        <p className="mt-3 font-sans text-[15px] leading-6 text-nebula">
          The portal opened onto empty space. Head back to the character index
          and pick a citizen who actually exists.
        </p>
        <Link
          href="/"
          className="mt-6 inline-flex min-h-9 items-center justify-center gap-2 rounded-control border border-portal/50 bg-portal px-3 py-2 font-sans text-[13px] leading-4 font-semibold tracking-[0.01em] text-portal-ink transition-[background-color,border-color,color] duration-[var(--motion-snap)] ease-[var(--ease-snap)] hover:bg-[#c8ff62] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-portal"
        >
          Back to characters
        </Link>
      </section>
    </main>
  );
}
