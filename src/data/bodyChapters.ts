import type { AppState, WorkoutKind } from "../types";

export type BodyChapter = {
  id: string;
  number: number;
  title: string;
  story: string;
  task: string;
};

export const bodyChapters: BodyChapter[] = [
  {
    id: "body-1",
    number: 1,
    title: "Пробуждение тела",
    story: "Тело ещё спит в старом ритме, как дом, где огонь не гасили, но и не поддерживали. Первая записанная работа не делает героя. Она возвращает причине право действовать: один честный след будит следующий день и открывает дорогу силы.",
    task: "Запиши одну тренировку: вид, минуты и тяжесть.",
  },
  {
    id: "body-2",
    number: 2,
    title: "Ритм двух дней",
    story: "Один выход ещё можно назвать случайностью. Время любит повторение: второй день работы превращает случай в ритм, а ритм уже держит тело так, как держит дорогу повторённый шаг.",
    task: "Запиши вторую тренировку.",
  },
  {
    id: "body-3",
    number: 3,
    title: "Сила",
    story: "Сила не приходит от обещания и не живёт в красивом плане. Она появляется там, где тело держит вес и не торгуется. Малое усилие, повторённое честно, со временем становится крепостью.",
    task: "Запиши тренировку вида «сила».",
  },
  {
    id: "body-4",
    number: 4,
    title: "Выносливость",
    story: "Короткий рывок красив и быстро кончается. Длинный шаг тише, зато он несёт охотника дальше, когда дыхание уже просит остановиться. Выносливость — это верность пути после того, как прошла первая ярость.",
    task: "Запиши выносливость или прогулку.",
  },
  {
    id: "body-5",
    number: 5,
    title: "Мобильность",
    story: "Тело должно не только бить, но и двигаться без скрипа. Сустав, которому не дают хода, сначала молчит, потом начинает править всем шагом. Ранг на одной ноге не стоит: дорога требует и силы, и свободы движения.",
    task: "Запиши тренировку вида «мобильность».",
  },
  {
    id: "body-6",
    number: 6,
    title: "Режим восстановления",
    story: "Работа без восстановления сжигает запас так же верно, как огонь без дров. Пауза здесь нужна, чтобы раны закрылись. Система только помнит твой режим. Дозы назначаешь ты сам, и эта глава не лечит — она возвращает мере место рядом с трудом.",
    task: "Добавь добавку и отметь сегодняшний приём или запиши третью тренировку.",
  },
  {
    id: "body-7",
    number: 7,
    title: "Неделя тела",
    story: "Неделя закрывается не настроением, а следом. Четыре работы за семь дней — не подвиг и не украшение. Это закон малого повторения: тело остаётся в игре, пока дни не становятся пустыми.",
    task: "Собери четыре тренировки за последние семь дней.",
  },
];

function daysAgo(days: number) {
  const date = new Date();
  date.setDate(date.getDate() - days);
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

function hasKind(state: AppState, kinds: WorkoutKind[]) {
  return state.body.workouts.some((item) => kinds.includes(item.kind));
}

export function bodyChapterDone(state: AppState, id: string) {
  const today = daysAgo(0);
  const weekStart = daysAgo(6);
  const weekCount = state.body.workouts.filter((item) => item.date >= weekStart).length;
  const takenToday = state.body.supplements.some(
    (item) =>
      item.active && state.body.logs.some((log) => log.supplementId === item.id && log.date === today),
  );

  if (id === "body-1") return state.body.workouts.length >= 1;
  if (id === "body-2") return state.body.workouts.length >= 2;
  if (id === "body-3") return hasKind(state, ["сила"]);
  if (id === "body-4") return hasKind(state, ["выносливость", "прогулка"]);
  if (id === "body-5") return hasKind(state, ["мобильность"]);
  if (id === "body-6") return (state.body.supplements.length > 0 && takenToday) || state.body.workouts.length >= 3;
  if (id === "body-7") return weekCount >= 4;
  return false;
}

export function bodyChapterList(state: AppState) {
  let previousDone = true;
  return bodyChapters.map((chapter) => {
    const done = bodyChapterDone(state, chapter.id);
    const open = previousDone;
    previousDone = previousDone && done;
    return { ...chapter, done, open, locked: !open };
  });
}

export function currentBodyChapter(state: AppState) {
  return bodyChapterList(state).find((chapter) => chapter.open && !chapter.done) ?? null;
}

export function bodyChaptersDone(state: AppState) {
  return bodyChapterList(state).filter((chapter) => chapter.open && chapter.done).length;
}
