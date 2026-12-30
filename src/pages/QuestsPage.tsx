import { Link } from "react-router-dom";
import { hunterRank, quests, questProgress, rankBoss } from "../lib/game";
import { useStore } from "../store/Store";

const hrefByQuest = {
  "drill-inversion": "/drill",
  "close-contact": "/crm",
  "audit-subscriptions": "/finance",
  "bind-triangle": "/notes",
  "first-workout": "/body",
  "take-supplements": "/body",
  "answer-system": "/talk",
  "confess-enemy": "/raid",
} as const;

export function QuestsPage() {
  const { state } = useStore();

  return (
    <div className="stack">
      <header className="page-head">
        <p className="kicker">задания · действие</p>
        <h1>Квесты</h1>
        <p className="lede">
          Квест закрывается действием, не отметкой. Теперь нужно больше работы: два хода там, где раньше хватало одного,
          и испытание вопросами в бою.
        </p>
        <Link to="/raid" className="text-link">
          Открыть рейд и прохождения
        </Link>
      </header>
      {quests.map((quest) => {
        const done = questProgress(state, quest.id);
        const href =
          quest.id === "confess-enemy" ? `/battle/${rankBoss(hunterRank(state)).id}` : hrefByQuest[quest.id];
        return (
          <Link key={quest.id} to={href} className="frame stack plaque">
            <h2>{quest.title}</h2>
            <p className="muted">{quest.brief}</p>
            <p>{done ? "Закрыт" : "Открыт · нажми, чтобы перейти к действию"}</p>
          </Link>
        );
      })}
    </div>
  );
}
