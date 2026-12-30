import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { emptyModel, useStore } from "../store/Store";
import type { MentalModel } from "../types";

export function ModelsPage() {
  const { state, saveModel, deleteModel } = useStore();
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState(state.models[0]?.id ?? "");
  const [draft, setDraft] = useState<Omit<MentalModel, "updatedAt"> | null>(null);

  const models = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return state.models.filter((model) =>
      `${model.title} ${model.essence} ${model.slug}`.toLowerCase().includes(needle),
    );
  }, [query, state.models]);

  const selected = state.models.find((model) => model.id === selectedId) ?? models[0];
  const editing = draft ?? selected;

  return (
    <div className="stack">
      <header className="page-head">
        <div>
          <h1>Ментальные модели</h1>
          <p className="lede">Короткие правила мышления, к которым можно вернуться перед решением.</p>
        </div>
        <div className="actions">
          <Link className="btn" to="/drill">
            Тренажёр
          </Link>
          <button
            className="btn btn-solid"
            type="button"
            onClick={() => {
              const next = emptyModel();
              setDraft(next);
              setSelectedId(next.id);
            }}
          >
            Новая модель
          </button>
        </div>
      </header>

      <div className="toolbar">
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Найти модель"
        />
      </div>

      <div className="split">
        <div className="list">
          {models.map((model) => (
            <button
              key={model.id}
              type="button"
              className={`list-item${selected?.id === model.id && !draft ? " active" : ""}`}
              onClick={() => {
                setDraft(null);
                setSelectedId(model.id);
              }}
            >
              {model.title}
            </button>
          ))}
          {!models.length ? <p className="empty">Моделей пока нет.</p> : null}
        </div>

        {editing ? (
          <form
            className="frame stack"
            onSubmit={(event) => {
              event.preventDefault();
              if (!editing.title.trim()) return;
              try {
                saveModel({
                  ...editing,
                  slug: editing.slug || editing.title.toLowerCase().replace(/\s+/g, "-"),
                });
                setSelectedId(editing.id);
                setDraft(null);
              } catch (error) {
                window.alert(error instanceof Error ? error.message : "Не удалось сохранить модель.");
              }
            }}
          >
            <label className="field">
              <span>Название</span>
              <input
                value={editing.title}
                onChange={(event) => setDraft({ ...editing, title: event.target.value })}
              />
            </label>
            <label className="field">
              <span>Суть</span>
              <textarea
                value={editing.essence}
                onChange={(event) => setDraft({ ...editing, essence: event.target.value })}
              />
            </label>
            <label className="field">
              <span>Когда применять</span>
              <textarea
                value={editing.whenToUse}
                onChange={(event) => setDraft({ ...editing, whenToUse: event.target.value })}
              />
            </label>
            <label className="field">
              <span>Как применять</span>
              <textarea
                value={editing.howToApply}
                onChange={(event) => setDraft({ ...editing, howToApply: event.target.value })}
              />
            </label>
            <label className="field">
              <span>Ловушка</span>
              <textarea
                value={editing.trap}
                onChange={(event) => setDraft({ ...editing, trap: event.target.value })}
              />
            </label>
            <label className="field">
              <span>Пример</span>
              <textarea
                value={editing.example}
                onChange={(event) => setDraft({ ...editing, example: event.target.value })}
              />
            </label>
            <div className="actions">
              <button className="btn btn-solid" type="submit">
                Сохранить модель
              </button>
              {state.models.some((model) => model.id === editing.id) ? (
                <button
                  className="btn btn-danger"
                  type="button"
                  onClick={() => {
                    deleteModel(editing.id);
                    setDraft(null);
                    setSelectedId("");
                  }}
                >
                  Удалить
                </button>
              ) : null}
            </div>
          </form>
        ) : (
          <p className="empty">Выберите модель или создайте новую.</p>
        )}
      </div>
    </div>
  );
}
