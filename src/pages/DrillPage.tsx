import { useState } from "react";
import { Link } from "react-router-dom";
import { useStore } from "../store/Store";

export function DrillPage() {
  const { state, saveDrill } = useStore();
  const inversion = state.models.find((model) => model.id === "model-inversion") ?? state.models[0];
  const [modelId, setModelId] = useState(inversion?.id ?? "");
  const [situation, setSituation] = useState("");
  const [conclusion, setConclusion] = useState("");
  const [message, setMessage] = useState("");

  return (
    <form
      className="frame stack"
      onSubmit={(event) => {
        event.preventDefault();
        if (!modelId || !situation.trim() || !conclusion.trim()) return;
        saveDrill({ modelId, situation, conclusion });
        setSituation("");
        setConclusion("");
        setMessage("Разбор записан. Целостность мышления выросла.");
      }}
    >
      <header className="page-head">
        <h1>Тренажёр решения</h1>
        <p className="lede">Модель здесь не справка, а инструмент разбора конкретной ситуации.</p>
      </header>
      <label className="field">
        <span>Модель</span>
        <select value={modelId} onChange={(event) => setModelId(event.target.value)}>
          {state.models.map((model) => (
            <option key={model.id} value={model.id}>
              {model.title}
            </option>
          ))}
        </select>
      </label>
      <label className="field">
        <span>Ситуация</span>
        <textarea value={situation} onChange={(event) => setSituation(event.target.value)} />
      </label>
      <label className="field">
        <span>Вывод</span>
        <textarea value={conclusion} onChange={(event) => setConclusion(event.target.value)} />
      </label>
      <button className="btn btn-solid" type="submit">
        Записать разбор
      </button>
      {message ? <p>{message}</p> : null}
      <div className="stack">
        {state.player.drills.map((drill) => (
          <Link key={drill.id} to="/models" className="list-item plaque">
            <strong>{state.models.find((model) => model.id === drill.modelId)?.title}</strong>
            <p>{drill.situation}</p>
            <p className="muted">{drill.conclusion}</p>
          </Link>
        ))}
      </div>
    </form>
  );
}
