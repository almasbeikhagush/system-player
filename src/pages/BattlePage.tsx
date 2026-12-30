import { useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import { BossIntro } from "../components/BossIntro";
import { TrialGate } from "../components/TrialGate";
import { bosses } from "../data/raid";
import { PRINCE_TRIAL_LENGTH } from "../data/trials";
import { artUrl } from "../lib/art";
import { confessionCount, confessionList, confessionReady } from "../lib/confess";
import { hunterLevel, hunterRank } from "../lib/game";
import { battleAccess, bossStatus, maxHp, pendingPathChoices } from "../lib/raid";
import { nextPrinceQuestion, trialSummaryOf } from "../lib/trial";
import { useStore } from "../store/Store";

export function BattlePage() {
  const { bossId } = useParams();
  const { state, answerConfession, closePrinceTrial, startHunterBattle } = useStore();
  const boss = bosses.find((item) => item.id === bossId);

  useEffect(() => {
    if (!boss) return;
    const status = bossStatus(state, boss.id);
    if (status.dead) return;
    if (battleAccess(state, boss.id)) return;
    if (!state.player.bossIntros.includes(boss.id)) return;
    if (state.player.activeBattle !== boss.id) startHunterBattle(boss.id);
  }, [boss, state, startHunterBattle]);

  if (!boss) {
    return (
      <div className="stack">
        <h1>Враг не найден</h1>
        <Link to="/raid">Вернуться в рейд</Link>
      </div>
    );
  }

  const status = bossStatus(state, boss.id);
  const denied = battleAccess(state, boss.id);
  const offer = pendingPathChoices(state);
  const confessed = confessionReady(state, boss.id);
  const answers = confessionList(state, boss.id);
  const prompt = nextPrinceQuestion(state, boss.id);
  const summary = trialSummaryOf(state, boss.id);

  if (!denied && !status.dead && !state.player.bossIntros.includes(boss.id)) {
    return <BossIntro boss={boss} />;
  }

  return (
    <div className="stack">
      <header className="page-head">
        <p className="kicker">
          босс греха · ранг {hunterRank(state)} · уровень {hunterLevel(state)}
        </p>
        <h1>{boss.name}</h1>
        <p className="lede">{boss.opening}</p>
      </header>

      <article className="boss-card">
        <img src={artUrl(boss.image)} alt={boss.name} />
        <div className="boss-body">
          <p className="kicker">
            {boss.vice} · здоровье охотника {state.player.hp}/{maxHp(state)}
          </p>
          <div className="meter danger-meter">
            <span style={{ width: `${Math.round(status.ratio * 100)}%` }} />
          </div>
          <p>{status.dead ? boss.win : `У врага осталось ${status.left} из ${status.total}`}</p>
          {status.dead ? (
            <div className="stack">
              <p>Добыча пала на склад. Надень её, иначе это только картинка.</p>
              {offer.length ? (
                <Link to="/path" className="btn btn-solid">
                  Выбрать путь нового ранга
                </Link>
              ) : (
                <Link to="/raid" className="btn btn-solid">
                  К следующему врагу
                </Link>
              )}
              <Link to="/inventory" className="text-link">
                Открыть склад
              </Link>
            </div>
          ) : null}
        </div>
      </article>

      {denied ? (
        <section className="frame stack">
          <h2>Бой закрыт</h2>
          <p>{denied}</p>
          <Link to={offer.length ? "/path" : "/raid"} className="btn btn-solid">
            {offer.length ? "Выбрать путь" : "К текущему врагу"}
          </Link>
        </section>
      ) : status.dead ? (
        <section className="frame stack">
          <h2>Глава закрыта</h2>
          <p>{summary || boss.win}</p>
          <p>Демоны двора пали, босс греха пал. Эта глава ранга пройдена.</p>
        </section>
      ) : prompt ? (
        <TrialGate
          kicker="испытание босса греха"
          title="Ответь и пройди дальше"
          lead="Демоны уже позади. Можно отвечать коротко. После пяти ответов Система подведёт итог и закроет главу."
          question={prompt.question}
          progress={`${confessionCount(state, boss.id) + 1} из ${PRINCE_TRIAL_LENGTH}`}
          lastTruth={answers[answers.length - 1]?.truth}
          onAnswer={(text) => answerConfession(boss.id, text)}
        />
      ) : confessed ? (
        <section className="frame stack">
          <h2>Итог боя</h2>
          <p>{summary || "Пять ответов приняты. Система сводит итог."}</p>
          <button className="btn btn-solid" type="button" onClick={() => closePrinceTrial(boss.id)}>
            Закрыть испытание
          </button>
        </section>
      ) : null}

      <section className="frame stack">
        <h2>Ход боя</h2>
        {state.player.battleLog.length ? (
          state.player.battleLog.map((line, index) => <p key={`${line}-${index}`}>{line}</p>)
        ) : (
          <p className="empty">Бой ещё не начат. Открой вопросы и ответь честно.</p>
        )}
      </section>
    </div>
  );
}
