import { useMemo, useState } from "react";
import { randomAphorism } from "../data/aphorisms";

export function AphorismGate({ onEnter }: { onEnter: () => void }) {
  const aphorism = useMemo(() => randomAphorism(), []);
  const [leaving, setLeaving] = useState(false);

  function enter() {
    if (leaving) return;
    setLeaving(true);
    window.setTimeout(onEnter, 420);
  }

  return (
    <div className={leaving ? "gate enter-fade is-leaving" : "gate enter-fade"}>
      <button className="system-window plaque" type="button" disabled={leaving} onClick={enter}>
        <p className="system-kicker">Система</p>
        <h1>Вход в штаб</h1>
        <p className="aphorism">{aphorism.text}</p>
        <p className="aphorism-meta">{aphorism.author}</p>
        <span className="btn btn-solid">Принять и войти</span>
      </button>
    </div>
  );
}
