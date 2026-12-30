import { useState, type FormEvent } from "react";
import { systemIsSilent } from "../lib/game";
import { replyChoices, silenceCopy } from "../lib/voice";
import { useStore } from "../store/Store";

export function SystemVoice({ expanded = false }: { expanded?: boolean }) {
  const { state, replyToSystem } = useStore();
  const [open, setOpen] = useState(expanded);
  const [draft, setDraft] = useState("");
  const [talking, setTalking] = useState(false);
  const silent = systemIsSilent(state);

  async function send(text: string) {
    const trimmed = text.trim();
    if (!trimmed || talking) return;
    setTalking(true);
    setDraft("");
    try {
      await replyToSystem(trimmed);
    } finally {
      setTalking(false);
    }
  }

  if (silent) {
    return (
      <button
        className="system-window voice-panel silent-panel plaque"
        type="button"
        onClick={() => document.getElementById("friend-return")?.scrollIntoView({ behavior: "smooth" })}
      >
        <p className="system-kicker">Связь оборвана</p>
        <p className="voice-line">{silenceCopy()}</p>
      </button>
    );
  }

  const lastSystem =
    state.player.lastVoiceText ||
    state.player.voiceLog.find((turn) => turn.speaker === "system")?.text ||
    "Штаб открыт. Я твой спутник. Покажи ход, и я пойду рядом.";

  const history = [...state.player.voiceLog].slice(0, expanded ? 8 : 0).reverse();

  return (
    <section className="system-window voice-panel">
      <button className="plaque" type="button" onClick={() => setOpen((value) => !value)}>
        <p className="system-kicker">Спутник</p>
        <p className="voice-line">{talking ? "Система слушает и собирает ответ..." : lastSystem}</p>
      </button>
      {open ? (
        <div className="stack voice-chat">
          <div className="voice-log">
            {history.map((turn) => (
              <p key={turn.id} className={turn.speaker === "system" ? "voice-turn system-turn" : "voice-turn"}>
                <span>{turn.speaker === "system" ? "Система" : "Ты"}</span>
                {turn.text}
              </p>
            ))}
          </div>
          <div className="actions">
            {replyChoices.map((choice) => (
              <button
                key={choice}
                className="btn"
                type="button"
                disabled={talking}
                onClick={() => {
                  void send(choice);
                }}
              >
                {choice}
              </button>
            ))}
          </div>
          <form
            className="voice-compose"
            onSubmit={(event: FormEvent) => {
              event.preventDefault();
              void send(draft);
            }}
          >
            <textarea
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              placeholder="Напиши спутнику. Можно попросить совет, пошутить или рассказать, как ты."
              rows={3}
              disabled={talking}
            />
            <button className="btn btn-solid" type="submit" disabled={talking || !draft.trim()}>
              {talking ? "Жду ответ" : "Сказать"}
            </button>
          </form>
        </div>
      ) : null}
    </section>
  );
}
