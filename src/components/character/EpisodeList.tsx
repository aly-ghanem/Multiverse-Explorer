export interface EpisodeListItem {
  id: string;
  name: string;
  airDate: string;
}

interface EpisodeListProps {
  episodes: EpisodeListItem[];
}

export function EpisodeList({ episodes }: EpisodeListProps) {
  if (episodes.length === 0) {
    return (
      <p className="font-sans text-[15px] leading-6 text-nebula">
        No episode log on file. This citizen&apos;s appearances weren&apos;t
        worth the scanner&apos;s attention, apparently.
      </p>
    );
  }

  return (
    <ul className="divide-y divide-line overflow-hidden rounded-card border border-line">
      {episodes.map((episode) => (
        <li
          key={episode.id}
          className="flex items-baseline justify-between gap-4 px-4 py-3"
        >
          <span className="font-sans text-[15px] leading-6 font-medium text-signal">
            {episode.name}
          </span>
          <span className="shrink-0 font-mono text-[12px] leading-[18px] text-nebula">
            {episode.airDate}
          </span>
        </li>
      ))}
    </ul>
  );
}
