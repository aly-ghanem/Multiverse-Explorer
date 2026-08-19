import { notFound } from "next/navigation";

import { getCharacterDetail } from "@/lib/api/graphql/client";
import type { CharacterStatus } from "@/lib/types/character";

import { RouteTitle } from "@/components/a11y/RouteTitle";

import { EpisodeList, type EpisodeListItem } from "./EpisodeList";
import { PortalArrival } from "./PortalArrival";
import { SharedCharacterImage } from "./SharedCharacterImage";
import { StatusBadge } from "./StatusBadge";

interface CharacterDetailProps {
  id: string;
  priorityImage?: boolean;
}

function toCharacterStatus(status: string | null): CharacterStatus {
  if (status === "Alive" || status === "Dead") {
    return status;
  }

  return "unknown";
}

export async function CharacterDetail({
  id,
  priorityImage = false,
}: CharacterDetailProps) {
  const character = await getCharacterDetail(id);
  const characterId = Number(character.id);

  if (!Number.isFinite(characterId) || !character.name || !character.image) {
    notFound();
  }

  const episodes: EpisodeListItem[] = [];
  for (const episode of character.episode) {
    if (episode?.id && episode.name && episode.air_date) {
      episodes.push({
        id: episode.id,
        name: episode.name,
        airDate: episode.air_date,
      });
    }
  }

  return (
    <article className="grid gap-6 p-5 sm:grid-cols-[minmax(14rem,18rem)_1fr] sm:p-8">
      <PortalArrival />
      <SharedCharacterImage
        src={character.image}
        alt={character.name}
        sizes="(max-width: 640px) 100vw, 18rem"
        priority={priorityImage}
        variant="detail"
      />
      <div className="min-w-0">
        <div className="mb-6 space-y-2">
          <p className="font-sans text-[12px] leading-4 font-medium tracking-[0.04em] text-nebula uppercase">
            {character.species ?? "Unknown species"}
          </p>
          <RouteTitle className="font-display text-[40px] leading-12 font-semibold tracking-[-0.03em] text-signal">
            {character.name}
          </RouteTitle>
          <StatusBadge status={toCharacterStatus(character.status)} />
        </div>

        <dl className="grid gap-4 border-y border-line py-5 font-sans text-[15px] leading-6 sm:grid-cols-3">
          <div>
            <dt className="font-sans text-[12px] leading-4 tracking-[0.04em] text-nebula uppercase">
              Gender
            </dt>
            <dd className="mt-1 text-signal">
              {character.gender ?? "unknown"}
            </dd>
          </div>
          <div>
            <dt className="font-sans text-[12px] leading-4 tracking-[0.04em] text-nebula uppercase">
              Origin
            </dt>
            <dd className="mt-1 text-signal">
              {character.origin?.name ?? "Unknown"}
            </dd>
          </div>
          <div>
            <dt className="font-sans text-[12px] leading-4 tracking-[0.04em] text-nebula uppercase">
              Last known location
            </dt>
            <dd className="mt-1 text-signal">
              {character.location?.name ?? "Unknown"}
            </dd>
          </div>
        </dl>
      </div>

      <section className="sm:col-span-2">
        <h2 className="mb-3 font-display text-2xl leading-8 font-semibold tracking-[-0.02em] text-signal">
          Episodes
        </h2>
        <EpisodeList episodes={episodes} />
      </section>
    </article>
  );
}
