import { SystemVoice } from "../components/SystemVoice";

export function TalkPage() {
  return (
    <div className="stack">
      <header className="page-head">
        <p className="kicker">спутник</p>
        <h1>Разговор</h1>
        <p className="lede">
          Здесь полный диалог с системой. На остальных экранах она говорит одной строкой, чтобы не закрывать игру.
        </p>
      </header>
      <SystemVoice expanded />
    </div>
  );
}
