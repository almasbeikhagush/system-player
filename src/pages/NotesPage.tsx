import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { newId, noteIdFromTitle } from "../lib/ids";
import { useStore } from "../store/Store";
import type { Note } from "../types";

function extractLinks(body: string, notes: Note[], models: { id: string; slug: string }[]) {
  const matches = [...body.matchAll(/\[\[([^\]]+)\]\]/g)].map((match) => match[1]);
  const ids = new Set<string>();
  for (const token of matches) {
    const note = notes.find((item) => item.id === token || item.title === token);
    const model = models.find((item) => item.slug === token || item.id === token);
    if (note) ids.add(note.id);
    if (model) ids.add(model.id);
  }
  return [...ids];
}

export function NotesPage() {
  const { state, saveNote, deleteNote } = useStore();
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState(state.notes[0]?.id ?? "");
  const [draft, setDraft] = useState<Note | null>(null);

  const notes = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return state.notes.filter((note) =>
      `${note.title} ${note.body} ${note.tags.join(" ")}`.toLowerCase().includes(needle),
    );
  }, [query, state.notes]);

  const selected = state.notes.find((note) => note.id === selectedId) ?? notes[0];
  const editing = draft ?? selected;
  const backlinks = editing
    ? state.notes.filter((note) => note.id !== editing.id && note.links.includes(editing.id))
    : [];

  return (
    <div className="stack">
      <header className="page-head">
        <div>
          <h1>Заметки</h1>
          <p className="lede">
            Карточки связываются через [[название]] или [[slug модели]]. Первая запись уже
            стоит: рычаг важнее часов.
          </p>
        </div>
        <button
          className="btn btn-solid"
          type="button"
          onClick={() => {
            const note: Note = {
              id: newId("note"),
              title: "",
              body: "",
              tags: [],
              links: [],
              createdAt: "",
              updatedAt: "",
            };
            setDraft(note);
            setSelectedId(note.id);
          }}
        >
          Новая заметка
        </button>
      </header>

      <div className="toolbar">
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Найти заметку"
        />
      </div>

      <div className="split">
        <div className="list">
          {notes.map((note) => (
            <button
              key={note.id}
              type="button"
              className={`list-item${selected?.id === note.id && !draft ? " active" : ""}`}
              onClick={() => {
                setDraft(null);
                setSelectedId(note.id);
              }}
            >
              {note.title || "Без названия"}
            </button>
          ))}
          {!notes.length ? <p className="empty">Заметок пока нет.</p> : null}
        </div>

        {editing ? (
          <form
            className="frame stack"
            onSubmit={(event) => {
              event.preventDefault();
              if (!editing.title.trim()) return;
              const id =
                state.notes.some((note) => note.id === editing.id) || editing.id.startsWith("20")
                  ? editing.id
                  : noteIdFromTitle(editing.title);
              try {
                saveNote({
                  ...editing,
                  id,
                  links: extractLinks(editing.body, state.notes, state.models),
                });
                setSelectedId(id);
                setDraft(null);
              } catch (error) {
                window.alert(error instanceof Error ? error.message : "Не удалось сохранить заметку.");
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
              <span>Текст</span>
              <textarea
                value={editing.body}
                onChange={(event) => setDraft({ ...editing, body: event.target.value })}
              />
            </label>
            <label className="field">
              <span>Метки через запятую</span>
              <input
                value={editing.tags.join(", ")}
                onChange={(event) =>
                  setDraft({
                    ...editing,
                    tags: event.target.value
                      .split(",")
                      .map((tag) => tag.trim())
                      .filter(Boolean),
                  })
                }
              />
            </label>
            <div>
              {editing.tags.map((tag) => (
                <span className="tag" key={tag}>
                  {tag}
                </span>
              ))}
            </div>
            <div>
              <p className="muted">Связи из текста</p>
              {extractLinks(editing.body, state.notes, state.models).map((id) => {
                const note = state.notes.find((item) => item.id === id);
                const model = state.models.find((item) => item.id === id);
                if (note) {
                  return (
                    <button
                      key={id}
                      className="btn"
                      type="button"
                      onClick={() => {
                        setDraft(null);
                        setSelectedId(note.id);
                      }}
                    >
                      {note.title}
                    </button>
                  );
                }
                if (model) {
                  return (
                    <Link key={id} className="btn" to="/models">
                      {model.title}
                    </Link>
                  );
                }
                return null;
              })}
            </div>
            <div>
              <p className="muted">На эту заметку ссылаются</p>
              {backlinks.length ? (
                backlinks.map((note) => (
                  <button
                    key={note.id}
                    className="btn"
                    type="button"
                    onClick={() => {
                      setDraft(null);
                      setSelectedId(note.id);
                    }}
                  >
                    {note.title}
                  </button>
                ))
              ) : (
                <p className="empty">Обратных ссылок пока нет.</p>
              )}
            </div>
            <p className="note-body muted">{editing.id}</p>
            <div className="actions">
              <button className="btn btn-solid" type="submit">
                Сохранить заметку
              </button>
              {state.notes.some((note) => note.id === editing.id) ? (
                <button
                  className="btn btn-danger"
                  type="button"
                  onClick={() => {
                    deleteNote(editing.id);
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
          <p className="empty">Выберите заметку или создайте новую.</p>
        )}
      </div>
    </div>
  );
}
