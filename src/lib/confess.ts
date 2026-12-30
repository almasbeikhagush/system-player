import { confessions } from "../data/confessions";
import type { AppState, BossId, ConfessionAnswer } from "../types";

export function confessionList(state: AppState, id: BossId): ConfessionAnswer[] {
  return state.player.confessions?.[id] ?? [];
}

export function confessionCount(state: AppState, id: BossId) {
  return confessionList(state, id).length;
}

export function confessionReady(state: AppState, id: BossId) {
  return confessionCount(state, id) >= 5;
}

export function nextConfession(state: AppState, id: BossId) {
  const done = confessionCount(state, id);
  return confessions[id][done] ?? null;
}

export function honestAnswer(text: string, previous: string[]) {
  const clean = text.trim().replace(/\s+/g, " ");
  if (clean.length < 12) return "Можно коротко, но нужна хотя бы одна живая фраза о себе.";
  const words = clean.split(" ").filter(Boolean);
  if (words.length < 3) return "Добавь ещё пару слов. Так Система поймёт, что с тобой происходит.";
  if (/^(да|нет|не знаю|хз|ок|ладно|потом|норм|нормально)[.!?]*$/i.test(clean)) {
    return "Одного слова мало. Напиши коротко, что именно случилось.";
  }
  const lower = clean.toLowerCase();
  if (previous.some((item) => item.trim().toLowerCase() === lower)) {
    return "Этот ответ уже был. Напиши новую фразу, даже короткую.";
  }
  return "";
}
