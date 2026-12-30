import { ascensionStories } from "../data/lore";
import { CinematicStory } from "./CinematicStory";
import { useStore } from "../store/Store";
import type { Rank } from "../types";

export function AscensionStory({ rank }: { rank: Exclude<Rank, "E"> }) {
  const { acceptAscension } = useStore();
  const story = ascensionStories[rank];

  return (
    <CinematicStory
      kicker={`ранг ${rank}`}
      title={story.title}
      image="hero-gate.jpg"
      alt={`Вознесение к рангу ${rank}`}
      lines={story.lines}
      actionLabel="Принять вознесение"
      tone="rank"
      onDone={() => acceptAscension(rank)}
    />
  );
}
