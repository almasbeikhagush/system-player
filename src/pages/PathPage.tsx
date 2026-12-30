import { pathById } from "../data/raid";
import { hunterRank } from "../lib/game";
import { pendingPathChoices } from "../lib/raid";
import { useStore } from "../store/Store";

export function PathPage() {
  const { state, chooseHunterPath } = useStore();
  const offer = pendingPathChoices(state);

  return (
    <div className="stack">
      <header className="page-head">
        <p className="kicker">путь · ранг {hunterRank(state)}</p>
        <h1>Пути развития</h1>
        <p className="lede">
          На каждом ранге Система даёт три пути. Выбери один. Пока путь не выбран, бой этого ранга закрыт.
        </p>
      </header>

      {offer.length ? (
        <section className="path-grid">
          {offer.map((path) => (
            <button key={path.id} className="path-card plaque" type="button" onClick={() => chooseHunterPath(path.id)}>
              <p className="kicker">ранг {path.rank}</p>
              <h2>{path.name}</h2>
              <p>{path.brief}</p>
              <p className="muted">
                опыт +{path.xp} · урон +{path.damage} · здоровье +{path.hp}
              </p>
              <span className="btn btn-solid">Взять путь</span>
            </button>
          ))}
        </section>
      ) : (
        <p className="muted">Путь этого ранга уже выбран. Следующий откроется вместе с рангом.</p>
      )}

      <section className="stack">
        <h2>Взятые пути</h2>
        {state.player.paths.length ? (
          state.player.paths.map((id) => {
            const path = pathById(id);
            return (
              <article key={id} className="frame stack">
                <h3>{path?.name ?? id}</h3>
                <p className="muted">{path?.brief}</p>
              </article>
            );
          })
        ) : (
          <p className="empty">Путь ещё не выбран. Система ждёт решение, не обещание.</p>
        )}
      </section>
    </div>
  );
}
