import { Link } from "react-router-dom";
import { bosses } from "../data/raid";
import { sagaPages } from "../data/saga";
import { courtChapterList, sagaProgress, unlockedSagaPages } from "../lib/court";
import { useStore } from "../store/Store";

export function StoryPage() {
  const { state } = useStore();
  const unlocked = new Set(unlockedSagaPages(state));
  const progress = sagaProgress(state);
  const chapters = courtChapterList(state);
  const readable = sagaPages.filter((page) => unlocked.has(page.id));

  return (
    <div className="stack">
      <header className="page-head">
        <p className="kicker">роман семи дворов</p>
        <h1>История</h1>
        <p className="lede">
          Книга открывается твоим путём. Сейчас открыто {progress.chaptersDone} из {progress.chaptersTotal} глав и{" "}
          {readable.length} страниц.
        </p>
      </header>
      <section className="frame stack">
        <p className="kicker">пролог</p>
        <Link to="/story/prologue-1" className="plain-item plaque">
          Перерождение у Семи Дворов
        </Link>
      </section>
      {chapters.map((chapter) => (
        <section key={chapter.id} className="frame stack">
          <p className="kicker">
            {chapter.vice} · глава {chapter.number} · {chapter.dead}/{chapter.total} демонов
          </p>
          <h2>{chapter.title}</h2>
          {Array.from({ length: 10 }, (_, index) => {
            const id = `${chapter.id}-p${index + 1}`;
            const open = unlocked.has(id);
            return open ? (
              <Link key={id} to={`/story/${id}`} className="plain-item plaque">
                Страница {index + 1}
                {state.player.sagaRead.includes(id) ? " · прочитана" : ""}
              </Link>
            ) : (
              <p key={id} className="muted">
                Страница {index + 1} ещё закрыта. Её открывает бой главы.
              </p>
            );
          })}
        </section>
      ))}
      <section className="frame stack">
        <p className="kicker">боссы греха</p>
        <h2>Страницы после демонов двора</h2>
        {bosses.map((boss) => {
          const id = `${boss.id}-prince`;
          const open = unlocked.has(id);
          return open ? (
            <Link key={id} to={`/story/${id}`} className="plain-item plaque">
              {boss.name}
              {state.player.sagaRead.includes(id) ? " · прочитана" : ""}
            </Link>
          ) : (
            <p key={id} className="muted">
              {boss.name} ещё закрыт. Страница откроется после демонов двора и первого удара по боссу греха.
            </p>
          );
        })}
      </section>
    </div>
  );
}
