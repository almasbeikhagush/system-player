import { useState } from "react";
import { Link } from "react-router-dom";
import { newId } from "../lib/ids";
import { useStore } from "../store/Store";

export function JournalPage() {
  const { state, saveJournal } = useStore();
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [message, setMessage] = useState("");
  const journal = state.journal ?? [];

  return (
    <div className="stack">
      <header className="page-head">
        <p className="kicker">личные записи</p>
        <h1>Мои записи</h1>
        <p className="lede">
          Здесь можно открыть чистую страницу и записать своё. Старые записи лежат в архиве: их можно открыть и прочитать.
        </p>
      </header>

      <form
        className="frame stack"
        onSubmit={(event) => {
          event.preventDefault();
          if (!body.trim()) {
            setMessage("Сначала напиши текст записи.");
            return;
          }
          saveJournal({
            id: newId("journal"),
            title: title.trim() || "Запись без названия",
            body: body.trim(),
          });
          setTitle("");
          setBody("");
          setMessage("Запись сохранена в архиве.");
        }}
      >
        <h2>Новая запись</h2>
        <label className="field">
          <span>Название</span>
          <input value={title} onChange={(event) => setTitle(event.target.value)} placeholder="О чём эта страница" />
        </label>
        <label className="field">
          <span>Текст</span>
          <textarea
            value={body}
            onChange={(event) => setBody(event.target.value)}
            rows={6}
            placeholder="Напиши своими словами. Это твоя личная запись."
          />
        </label>
        <button className="btn btn-solid" type="submit">
          Сохранить запись
        </button>
        {message ? <p className="muted">{message}</p> : null}
      </form>

      <section className="stack">
        <h2>Архив</h2>
        {journal.length ? (
          journal.map((entry) => (
            <Link key={entry.id} to={`/journal/${entry.id}`} className="frame plaque">
              <p className="kicker">{entry.createdAt.slice(0, 10)}</p>
              <h3>{entry.title}</h3>
              <p className="muted">{entry.body.slice(0, 140)}</p>
            </Link>
          ))
        ) : (
          <p className="empty">Архив пока пуст. Первая запись появится здесь после сохранения.</p>
        )}
      </section>
    </div>
  );
}
