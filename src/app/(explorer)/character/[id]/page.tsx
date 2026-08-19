import type { Metadata } from "next";
import Link from "next/link";

import { CharacterDetail } from "@/components/character/CharacterDetail";
import { getCharacterDetail } from "@/lib/api/graphql/client";

interface CharacterPageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({
  params,
}: CharacterPageProps): Promise<Metadata> {
  const { id } = await params;
  const character = await getCharacterDetail(id);

  return {
    title: `${character.name} · Multiverse Explorer`,
    description: `${character.name} is logged in the Citadel character index.`,
  };
}

export default async function CharacterPage({ params }: CharacterPageProps) {
  const { id } = await params;

  return (
    <main className="mx-auto min-h-screen w-full max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      <Link
        href="/"
        className="mb-6 inline-flex font-sans text-[13px] leading-4 font-semibold tracking-[0.01em] text-nebula transition-colors duration-[var(--motion-snap)] ease-[var(--ease-snap)] hover:text-signal focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-portal"
      >
        ← Back to characters
      </Link>
      <CharacterDetail id={id} priorityImage />
    </main>
  );
}
