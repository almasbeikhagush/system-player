import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useStore } from "../store/Store";

export function JournalReadPage() {
  const { entryId } = useParams();
  const navigate = useNavigate();
  const { state, saveJournal, deleteJournal } = useStore();
  const entry = (state.journal ?? []).find((item) => item.id === entryId);
  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState(entry?.title ?? "");
  const [body, setBody] = useState(entry?.body ?? "");

  if (!entry) {
    return (
      <div className="stack">
        <h1>Запись не найдена</h1>
        <Link to="/journal">К архиву</Link>
      </div>
    );
  }

  return (
    <article className="stack">
      <p className="kicker">архив · {entry.createdAt.slice(0, 10)}</p>
      {editing ? (
        <form
          className="frame stack"
          onSubmit={(event) => {
            event.preventDefault();
            if (!body.trim()) return;
            saveJournal({ ...entry, title, body });
            setEditing(false);
          }}
        >
          <input value={title} onChange={(event) => setTitle(event.target.value)} />
          <textarea value={body} onChange={(event) => setBody(event.target.value)} rows={8} />
          <button className="btn btn-solid" type="submit">
            Сохранить правку
          </button>
        </form>
      ) : (
        <>
          <h1>{entry.title}</h1>
          <p className="story-book-text">{entry.body}</p>
        </>
      )}
      <div className="hero-actions">
        <Link to="/journal" className="btn">
          К архиву
        </Link>
        <button className="btn" type="button" onClick={() => setEditing((value) => !value)}>
          {editing ? "Закрыть правку" : "Править запись"}
        </button>
        <button
          className="btn btn-danger"
          type="button"
          onClick={() => {
            deleteJournal(entry.id);
            navigate("/journal");
          }}
        >
          Удалить
        </button>
      </div>
    </article>
  );
}
