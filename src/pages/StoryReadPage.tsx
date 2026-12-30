import { useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import { sagaPageById, sagaPages } from "../data/saga";
import { unlockedSagaPages } from "../lib/court";
import { useStore } from "../store/Store";

export function StoryReadPage() {
  const { pageId } = useParams();
  const { state, markSagaRead } = useStore();
  const page = sagaPageById(pageId ?? "");
  const unlocked = unlockedSagaPages(state);

  useEffect(() => {
    if (page && unlocked.includes(page.id)) markSagaRead(page.id);
  }, [markSagaRead, page, unlocked]);

  if (!page || !unlocked.includes(page.id)) {
    return (
      <div className="stack">
        <h1>Страница ещё закрыта</h1>
        <Link to="/story">К истории</Link>
      </div>
    );
  }

  const index = sagaPages.findIndex((item) => item.id === page.id);
  const next = sagaPages[index + 1];
  const prev = sagaPages[index - 1];

  return (
    <article className="story-book stack">
      <p className="kicker">
        {page.title} · страница {page.page}
      </p>
      <h1>{page.title}</h1>
      <p className="story-book-text">{page.text}</p>
      <div className="hero-actions">
        {prev && unlocked.includes(prev.id) ? (
          <Link to={`/story/${prev.id}`} className="btn">
            Предыдущая страница
          </Link>
        ) : null}
        {next && unlocked.includes(next.id) ? (
          <Link to={`/story/${next.id}`} className="btn btn-solid">
            Следующая страница
          </Link>
        ) : (
          <Link to="/story" className="btn btn-solid">
            К оглавлению
          </Link>
        )}
      </div>
    </article>
  );
}
