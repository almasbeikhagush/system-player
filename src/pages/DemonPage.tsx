import { useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import { CinematicStory } from "../components/CinematicStory";
import { TrialGate } from "../components/TrialGate";
import { demonById } from "../data/courts";
import { DEMON_TRIAL_LENGTH } from "../data/trials";
import { artUrl } from "../lib/art";
import { currentCourtDemon, demonDamage, demonDead } from "../lib/court";
import { hunterRank } from "../lib/game";
import { pendingPathChoices } from "../lib/raid";
import { demonTrialCount, demonTrialList, demonTrialReady, nextDemonQuestion, trialSummaryOf } from "../lib/trial";
import { useStore } from "../store/Store";

export function DemonPage() {
  const { demonId } = useParams();
  const { state, acceptDemonIntro, answerDemonTrial, closeDemonTrial, startDemonFight } = useStore();
  const demon = demonById(demonId ?? "");

  useEffect(() => {
    if (!demon) return;
    if (demonDead(state, demon.id)) return;
    if (!state.player.demonIntros.includes(demon.id)) return;
    if (demon.rank !== hunterRank(state)) return;
    if (state.player.activeDemon !== demon.id) startDemonFight(demon.id);
  }, [demon, state, startDemonFight]);

  if (!demon) {
    return (
      <div className="stack">
        <h1>Демон не найден</h1>
        <Link to="/raid">К рейду</Link>
      </div>
    );
  }

  const current = currentCourtDemon(state);
  const dead = demonDead(state, demon.id);
  const left = Math.max(0, demon.hp - demonDamage(state, demon.id));
  const locked =
    demon.rank !== hunterRank(state)
      ? `Этот демон ждёт ранг ${demon.rank}.`
      : pendingPathChoices(state).length
        ? "Сначала выбери путь ранга."
        : current && current.id !== demon.id && !dead
          ? `Сначала одолей ${current.name}.`
          : "";
  const answers = demonTrialList(state, demon.id);
  const prompt = nextDemonQuestion(state, demon.id);
  const summary = trialSummaryOf(state, demon.id);

  if (!locked && !dead && !state.player.demonIntros.includes(demon.id)) {
    return (
      <CinematicStory
        kicker={`глава ${demon.chapter} · демон ${demon.slot} из 5`}
        title={demon.name}
        image={demon.image}
        alt={demon.name}
        lines={demon.history}
        actionLabel="Принять историю и открыть вопросы"
        skipLabel="Пропустить историю"
        tone="boss"
        onDone={() => acceptDemonIntro(demon.id)}
      />
    );
  }

  return (
    <div className="stack">
      <header className="page-head">
        <p className="kicker">
          глава {demon.chapter} · {demon.epithet}
        </p>
        <h1>{demon.name}</h1>
        <p className="lede">{demon.history[3]}</p>
      </header>
      <article className="boss-card">
        <img src={artUrl(demon.image)} alt={demon.name} />
        <div className="boss-body">
          <p>{dead ? demon.praise : `Осталось ${left} из ${demon.hp}`}</p>
          <div className="meter danger-meter">
            <span style={{ width: `${Math.round((left / demon.hp) * 100)}%` }} />
          </div>
        </div>
      </article>
      {locked ? (
        <section className="frame stack">
          <h2>Квест закрыт</h2>
          <p>{locked}</p>
          <Link to="/raid" className="btn btn-solid">
            К текущей главе
          </Link>
        </section>
      ) : dead ? (
        <section className="frame stack">
          <h2>Итог боя</h2>
          <p>{summary || demon.praise}</p>
          <Link to="/story" className="btn btn-solid">
            Открыть новые страницы романа
          </Link>
          <Link to="/raid" className="text-link">
            {current ? "К следующему демону" : "К боссу греха"}
          </Link>
        </section>
      ) : prompt ? (
        <TrialGate
          kicker="испытание демона"
          title="Ответь и пройди дальше"
          lead="Бой идёт здесь. Можно отвечать коротко. После трёх ответов Система подведёт итог."
          question={prompt.question}
          progress={`${demonTrialCount(state, demon.id) + 1} из ${DEMON_TRIAL_LENGTH}`}
          lastTruth={answers[answers.length - 1]?.truth}
          onAnswer={(text) => answerDemonTrial(demon.id, text)}
        />
      ) : demonTrialReady(state, demon.id) ? (
        <section className="frame stack">
          <h2>Итог боя</h2>
          <p>{summary || "Ответы приняты. Система сводит итог."}</p>
          <button className="btn btn-solid" type="button" onClick={() => closeDemonTrial(demon.id)}>
            Закрыть испытание
          </button>
        </section>
      ) : null}
    </div>
  );
}
