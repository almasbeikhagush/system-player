import { useState } from "react";
import { bodyChapterList, bodyChaptersDone, currentBodyChapter } from "../data/bodyChapters";
import { bodyStats } from "../lib/game";
import { todayKey } from "../lib/ids";
import { useStore } from "../store/Store";
import type { WorkoutKind } from "../types";

const kinds: WorkoutKind[] = ["сила", "выносливость", "мобильность", "прогулка"];

export function BodyPage() {
  const { state, saveWorkout, deleteWorkout, saveSupplement, deleteSupplement, toggleSupplement } =
    useStore();
  const stats = bodyStats(state);
  const today = todayKey();
  const chapters = bodyChapterList(state);
  const current = currentBodyChapter(state);
  const doneCount = bodyChaptersDone(state);
  const [kind, setKind] = useState<WorkoutKind>("сила");
  const [minutes, setMinutes] = useState("30");
  const [intensity, setIntensity] = useState("3");
  const [note, setNote] = useState("");
  const [suppName, setSuppName] = useState("");
  const [dose, setDose] = useState("");
  const [purpose, setPurpose] = useState("");
  const [openWorkout, setOpenWorkout] = useState("");

  function jump(id: string) {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <div className="stack">
      <header className="page-head">
        <h1>Тело</h1>
        <p className="lede">
          Ранг без тела не держится. Тело проходит главами: каждая закрывается работой, следующая открывается после неё.
          БАДы здесь только учёт режима, не назначение лечения.
        </p>
      </header>

      <section className="frame stack">
        <p className="kicker">главы тела · {doneCount} из {chapters.length}</p>
        <h2>{current ? current.title : "Все главы тела закрыты"}</h2>
        <p>{current ? current.story : "Ты прошёл путь тела. Можно держать ритм дальше."}</p>
        {current ? <p className="muted">{current.task}</p> : null}
      </section>

      <section className="stack">
        {chapters.map((chapter) => (
          <button
            key={chapter.id}
            className={`frame plaque body-chapter ${chapter.open && !chapter.done ? "current-step" : ""}`}
            type="button"
            disabled={chapter.locked}
            onClick={() => jump(chapter.id === "body-6" && state.body.supplements.length === 0 ? "supplements" : "workout-form")}
          >
            <p className="kicker">
              глава {chapter.number}
              {chapter.open && chapter.done ? " · пройдена" : chapter.locked ? " · ещё закрыта" : " · текущая"}
            </p>
            <h3>{chapter.title}</h3>
            <p>{chapter.story}</p>
            <p className="muted">{chapter.task}</p>
          </button>
        ))}
      </section>

      <section className="stats">
        <button className="frame plaque" type="button" onClick={() => jump("workout-form")}>
          <span className="muted">Сила</span>
          <span className="stat-value">{stats.strength}</span>
        </button>
        <button className="frame plaque" type="button" onClick={() => jump("workout-form")}>
          <span className="muted">Выносливость</span>
          <span className="stat-value">{stats.endurance}</span>
        </button>
        <button className="frame plaque" type="button" onClick={() => jump("workout-form")}>
          <span className="muted">Мобильность</span>
          <span className="stat-value">{stats.mobility}</span>
        </button>
        <button className="frame plaque" type="button" onClick={() => jump("supplements")}>
          <span className="muted">Восстановление</span>
          <span className="stat-value">{stats.recovery}</span>
        </button>
      </section>

      <form
        id="workout-form"
        className="frame stack"
        onSubmit={(event) => {
          event.preventDefault();
          const mins = Number(minutes);
          const level = Number(intensity);
          if (!mins || mins < 1) return;
          saveWorkout({
            date: today,
            kind,
            minutes: mins,
            intensity: (Math.min(5, Math.max(1, level)) || 3) as 1 | 2 | 3 | 4 | 5,
            note: note.trim(),
          });
          setNote("");
        }}
      >
        <h2>Тренировка</h2>
        <label className="field">
          <span>Вид</span>
          <select value={kind} onChange={(event) => setKind(event.target.value as WorkoutKind)}>
            {kinds.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </label>
        <label className="field">
          <span>Минуты</span>
          <input value={minutes} onChange={(event) => setMinutes(event.target.value)} inputMode="numeric" />
        </label>
        <label className="field">
          <span>Тяжесть от 1 до 5</span>
          <input value={intensity} onChange={(event) => setIntensity(event.target.value)} inputMode="numeric" />
        </label>
        <label className="field">
          <span>Заметка</span>
          <input value={note} onChange={(event) => setNote(event.target.value)} placeholder="Что сделал и как вышел" />
        </label>
        <button className="btn btn-solid" type="submit">
          Записать тренировку
        </button>
      </form>

      <section className="stack">
        {state.body.workouts.map((workout) => (
          <article key={workout.id} className="list-item">
            <button
              className="plaque"
              type="button"
              onClick={() => setOpenWorkout((current) => (current === workout.id ? "" : workout.id))}
            >
              <strong>
                {workout.date} · {workout.kind}
              </strong>
              <p>
                {workout.minutes} мин · тяжесть {workout.intensity}
              </p>
              {openWorkout === workout.id && workout.note ? <p className="muted">{workout.note}</p> : null}
            </button>
            <button className="btn btn-danger" type="button" onClick={() => deleteWorkout(workout.id)}>
              Удалить
            </button>
          </article>
        ))}
        {!state.body.workouts.length ? (
          <button className="frame plaque" type="button" onClick={() => jump("workout-form")}>
            Тренировок пока нет. Первая запись откроет тело.
          </button>
        ) : null}
      </section>

      <form
        id="supplements"
        className="frame stack"
        onSubmit={(event) => {
          event.preventDefault();
          if (!suppName.trim()) return;
          saveSupplement({
            name: suppName.trim(),
            dose: dose.trim(),
            timesPerDay: 1,
            purpose: purpose.trim(),
            active: true,
          });
          setSuppName("");
          setDose("");
          setPurpose("");
        }}
      >
        <h2>БАДы</h2>
        <p className="muted">Система только помнит твой режим. Дозы назначает не она.</p>
        <label className="field">
          <span>Название</span>
          <input value={suppName} onChange={(event) => setSuppName(event.target.value)} />
        </label>
        <label className="field">
          <span>Доза</span>
          <input value={dose} onChange={(event) => setDose(event.target.value)} placeholder="как ты сам принимаешь" />
        </label>
        <label className="field">
          <span>Зачем</span>
          <input value={purpose} onChange={(event) => setPurpose(event.target.value)} />
        </label>
        <button className="btn btn-solid" type="submit">
          Добавить добавку
        </button>
      </form>

      <section className="stack">
        {state.body.supplements.map((item) => {
          const taken = state.body.logs.some((log) => log.supplementId === item.id && log.date === today);
          return (
            <article key={item.id} className="frame stack">
              <button className="plaque" type="button" onClick={() => toggleSupplement(item.id)}>
                <h2>{item.name}</h2>
                <p className="muted">
                  {item.dose || "доза не указана"}
                  {item.purpose ? ` · ${item.purpose}` : ""}
                </p>
                <p>{taken ? "Принято сегодня. Нажми, чтобы снять." : "Нажми, чтобы отметить приём."}</p>
              </button>
              <button className="btn btn-danger" type="button" onClick={() => deleteSupplement(item.id)}>
                Удалить
              </button>
            </article>
          );
        })}
        {!state.body.supplements.length ? (
          <button className="frame plaque" type="button" onClick={() => jump("supplements")}>
            Добавок пока нет. Нажми, чтобы добавить.
          </button>
        ) : null}
      </section>
    </div>
  );
}
