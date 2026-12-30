import { useState, type FormEvent } from "react";

const starters = [
  "Сегодня это было, когда ",
  "Мне мешает то, что ",
  "Сейчас я сделаю так: ",
];

export function TrialGate({
  kicker,
  title,
  lead,
  question,
  progress,
  lastTruth,
  onAnswer,
}: {
  kicker: string;
  title: string;
  lead: string;
  question: string;
  progress: string;
  lastTruth?: string;
  onAnswer: (text: string) => string;
}) {
  const [draft, setDraft] = useState("");
  const [error, setError] = useState("");

  function submit(event: FormEvent) {
    event.preventDefault();
    const denied = onAnswer(draft);
    if (denied) {
      setError(denied);
      return;
    }
    setDraft("");
    setError("");
  }

  return (
    <section className="frame stack confession-card">
      <p className="kicker">
        {kicker} · {progress}
      </p>
      <h2>{title}</h2>
      <p>{lead}</p>
      {lastTruth ? (
        <div className="plain-item">
          <p className="kicker">система</p>
          <p>{lastTruth}</p>
        </div>
      ) : null}
      <p className="confession-question">{question}</p>
      <p className="muted">Можно коротко. Одной честной фразы достаточно. Если трудно начать, нажми подсказку и допиши своими словами.</p>
      <div className="hint-row">
        {starters.map((hint) => (
          <button
            key={hint}
            className="btn"
            type="button"
            onClick={() => setDraft((current) => (current.trim() ? current : hint))}
          >
            {hint.trim()}
          </button>
        ))}
      </div>
      <form className="stack" onSubmit={submit}>
        <textarea
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          rows={3}
          placeholder="Напиши коротко, своими словами. Длинный ответ не обязателен."
        />
        {error ? <p className="danger-text">{error}</p> : null}
        <button className="btn btn-solid" type="submit">
          Ответить и пройти дальше
        </button>
      </form>
    </section>
  );
}
