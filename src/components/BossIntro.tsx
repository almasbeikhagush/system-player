import { bossIntros } from "../data/lore";
import { CinematicStory } from "./CinematicStory";
import { useStore } from "../store/Store";
import type { Boss } from "../data/raid";

export function BossIntro({ boss }: { boss: Boss }) {
  const { acceptBossIntro } = useStore();
  const intro = bossIntros[boss.id];

  return (
    <CinematicStory
      kicker={`босс греха · ранг ${boss.rank}`}
      title={intro.title}
      image={boss.image}
      alt={boss.name}
      lines={intro.lines}
      actionLabel="Принять историю и открыть вопросы"
      skipLabel="Пропустить сюжет"
      tone="boss"
      onDone={() => acceptBossIntro(boss.id)}
    />
  );
}
