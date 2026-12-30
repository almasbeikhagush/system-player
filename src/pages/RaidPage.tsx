import { Link } from "react-router-dom";
import { bosses } from "../data/raid";
import { artUrl } from "../lib/art";
import { hunterLevel, hunterRank, ranks, xpRank } from "../lib/game";
import { courtChapterList, currentCourtDemon, demonDamage, demonsCleared, demonsForSin } from "../lib/court";
import { battleAccess, bossStatus, currentEnemy, maxHp } from "../lib/raid";
import { useStore } from "../store/Store";

function viceGenitive(vice: string) {
  const forms: Record<string, string> = {
    Лень: "лени",
    Похоть: "похоти",
    Алчность: "алчности",
    Зависть: "зависти",
    Чревоугодие: "чревоугодия",
    Гордыня: "гордыни",
    Гнев: "гнева",
    Остановка: "остановки",
  };
  return forms[vice] ?? vice.toLowerCase();
}

export function RaidPage() {
  const { state } = useStore();
  const rank = hunterRank(state);
  const enemy = currentEnemy(state);
  const status = bossStatus(state, enemy.id);
  const demon = currentCourtDemon(state);
  const court = courtChapterList(state).filter((chapter) => chapter.rank === rank);
  const courtDemons = demonsForSin(enemy.id);
  const fallenDemons = courtDemons.filter((item) => (state.player.demonHits?.[item.id] ?? 0) >= item.hp).length;
  const demonsDone = demonsCleared(state, enemy.id);

  return (
    <div className="stack">
      <header className="page-head">
        <p className="kicker">
          рейд · ранг {rank} · уровень {hunterLevel(state)}
        </p>
        <h1>Двор {viceGenitive(enemy.vice)}</h1>
        <p className="lede">
          Сначала демоны этого двора, потом босс греха {enemy.name}. После его падения глава ранга закрывается. Опыт сам
          по себе ранг не поднимает. Сейчас опыт тянет к рангу {xpRank(state)}. Здоровье {state.player.hp}/{maxHp(state)}.
        </p>
      </header>

      <section className="frame stack">
        <p className="kicker">путь главы</p>
        <p>1. Демоны двора: {fallenDemons} из {courtDemons.length}</p>
        <p>2. Босс греха: {status.dead ? `${enemy.name} пал` : demonsDone ? `${enemy.name} открыт` : `${enemy.name} ещё закрыт`}</p>
        <p>3. Глава ранга: {status.dead ? "закрыта" : "ещё идёт"}</p>
      </section>

      {demon ? (
        <Link to={`/demon/${demon.id}`} className="boss-card plaque">
          <img src={artUrl(demon.image)} alt={demon.name} />
          <div className="boss-body">
            <p className="kicker">
              глава {demon.chapter} · демон {demon.slot} из 5
            </p>
            <h2>{demon.name}</h2>
            <p>{demon.epithet}</p>
            <p className="muted">Открой бой и ответь коротко на три вопроса. Система подведёт итог.</p>
            <p>
              Осталось {Math.max(0, demon.hp - demonDamage(state, demon.id))} из {demon.hp}
            </p>
          </div>
        </Link>
      ) : (
        <Link to={`/battle/${enemy.id}`} className="boss-card plaque">
          <img src={artUrl(enemy.image)} alt={enemy.name} />
          <div className="boss-body">
            <p className="kicker">босс греха · {enemy.vice}</p>
            <h2>{enemy.name}</h2>
            <p>{enemy.brief}</p>
            <p className="muted">{status.dead ? enemy.win : "Демоны пали. Открой бой с боссом и ответь на пять вопросов."}</p>
            <div className="meter danger-meter">
              <span style={{ width: `${Math.round(status.ratio * 100)}%` }} />
            </div>
          </div>
        </Link>
      )}

      <section className="stack">
        <h2>Главы двора</h2>
        {court.map((chapter) => (
          <Link key={chapter.id} to="/story" className="scene-card plaque">
            <p className="kicker">
              глава {chapter.number} · {chapter.dead}/{chapter.total}
            </p>
            <h3>{chapter.title}</h3>
            <p>{chapter.done ? "Пять демонов пали. Страницы романа открыты." : "Сначала пять демонов, потом следующая глава двора."}</p>
          </Link>
        ))}
        <Link to={`/battle/${enemy.id}`} className="scene-card plaque">
          <p className="kicker">после демонов</p>
          <h3>Босс греха: {enemy.name}</h3>
          <p>
            {status.dead
              ? "Босс пал. Глава этого ранга закрыта."
              : demonsDone
                ? "Все демоны двора пали. Можно идти к боссу греха."
                : "Босс откроется, когда падут все демоны двора."}
          </p>
        </Link>
      </section>

      <section className="stack">
        <h2>Лестница боссов греха</h2>
        {ranks.map((item) => {
          const boss = bosses.find((row) => row.rank === item)!;
          const row = bossStatus(state, boss.id);
          const lock = battleAccess(state, boss.id);
          return (
            <Link key={boss.id} to={`/battle/${boss.id}`} className="scene-card plaque">
              <p className="kicker">ранг {item} · {boss.vice}</p>
              <h3>{boss.name}</h3>
              <p>{row.dead ? boss.win : lock || boss.opening}</p>
            </Link>
          );
        })}
      </section>
    </div>
  );
}
