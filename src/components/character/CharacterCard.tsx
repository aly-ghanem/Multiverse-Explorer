"use client";

import Link from "next/link";
import { memo, useCallback, type MouseEvent } from "react";

import { useViewportReveal } from "@/hooks/useViewportReveal";
import { revealStagger, revealStaggerCap } from "@/lib/design/motion";
import { usePortalTransition } from "@/lib/design/portal-transition";
import type { Character } from "@/lib/types/character";
import { cn } from "@/lib/utils/cn";

import { SharedCharacterImage } from "./SharedCharacterImage";
import { StatusBadge } from "./StatusBadge";

interface CharacterCardProps {
  character: Character;
  index: number;
}

function CharacterCardComponent({ character, index }: CharacterCardProps) {
  const { ref, isRevealed } = useViewportReveal<HTMLElement>();
  const staggerDelay = Math.min((index % 5) * revealStagger, revealStaggerCap);
  const { beginPortalTransition } = usePortalTransition();
  const href = `/character/${String(character.id)}`;

  const handleClick = useCallback(
    (event: MouseEvent<HTMLAnchorElement>) => {
      if (
        window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey ||
        event.detail === 0
      ) {
        return;
      }

      const imageEl = event.currentTarget.querySelector<HTMLElement>(
        "[data-portal-source]",
      );
      if (!imageEl) {
        return;
      }

      event.preventDefault();
      const rect = imageEl.getBoundingClientRect();
      beginPortalTransition({
        x: event.clientX,
        y: event.clientY,
        src: character.image,
        rect: {
          top: rect.top,
          left: rect.left,
          width: rect.width,
          height: rect.height,
        },
        href,
      });
    },
    [beginPortalTransition, character.image, href],
  );

  return (
    <article
      ref={ref}
      style={{ transitionDelay: `${String(staggerDelay * 1000)}ms` }}
      className={cn(
        "viewport-reveal overflow-hidden rounded-card border border-line bg-orbit transition-[opacity,transform,border-color] hover:border-portal/30",
        isRevealed ? "translate-y-0 opacity-100" : "translate-y-2 opacity-0",
      )}
    >
      <Link
        href={href}
        onClick={handleClick}
        className="aperture block rounded-card focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-portal"
      >
        <SharedCharacterImage
          src={character.image}
          alt={character.name}
          sizes="(max-width: 768px) 50vw, (max-width: 1024px) 33vw, (max-width: 1280px) 25vw, 20vw"
          priority={index === 0}
        />
        <div className="space-y-2 p-3">
          <h2 className="truncate font-display text-base leading-6 font-semibold text-signal">
            {character.name}
          </h2>
          <p className="truncate font-sans text-[12px] leading-4 tracking-[0.04em] text-nebula uppercase">
            {character.species}
          </p>
          <StatusBadge status={character.status} />
        </div>
      </Link>
    </article>
  );
}

export const CharacterCard = memo(CharacterCardComponent);
