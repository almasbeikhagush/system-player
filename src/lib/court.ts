import { courtChapters, courtDemons, demonById, demonsForSin } from "../data/courts";
import { bosses } from "../data/raid";
import { hunterRank, rankBoss } from "./game";
import type { AppState, BossId } from "../types";

export function demonDamage(state: AppState, id: string) {
  return state.player.demonHits?.[id] ?? 0;
}

export function demonDead(state: AppState, id: string) {
  const demon = demonById(id);
  if (!demon) return false;
  return demonDamage(state, id) >= demon.hp;
}

export function demonsCleared(state: AppState, sinId: BossId) {
  return demonsForSin(sinId).every((demon) => demonDead(state, demon.id));
}

export function currentCourtDemon(state: AppState) {
  const sin = rankBoss(hunterRank(state));
  return demonsForSin(sin.id).find((demon) => !demonDead(state, demon.id)) ?? null;
}

export function chapterProgress(state: AppState, sinId: BossId, chapter: number) {
  const demons = demonsForSin(sinId).filter((demon) => demon.chapter === chapter);
  const dead = demons.filter((demon) => demonDead(state, demon.id)).length;
  return { total: demons.length, dead, done: dead >= demons.length };
}

export function unlockedSagaPages(state: AppState) {
  const pages: string[] = ["prologue-1"];
  for (const chapter of courtChapters) {
    const progress = chapterProgress(state, chapter.sinId, chapter.number);
    const open = progress.dead;
    for (let page = 1; page <= Math.min(10, open * 2); page += 1) {
      pages.push(`${chapter.id}-p${page}`);
    }
    if (progress.done) {
      for (let page = 1; page <= 10; page += 1) {
        const id = `${chapter.id}-p${page}`;
        if (!pages.includes(id)) pages.push(id);
      }
    }
  }
  for (const boss of bosses) {
    if ((state.player.bossHits?.[boss.id] ?? 0) > 0 && demonsCleared(state, boss.id)) {
      pages.push(`${boss.id}-prince`);
    }
  }
  return pages;
}

export function sagaProgress(state: AppState) {
  const unlocked = unlockedSagaPages(state);
  const chaptersDone = courtChapters.filter((chapter) => chapterProgress(state, chapter.sinId, chapter.number).done).length;
  return {
    unlocked: unlocked.length,
    chaptersDone,
    chaptersTotal: courtChapters.length,
    current: currentCourtDemon(state),
  };
}

export function courtChapterList(state: AppState) {
  return courtChapters.map((chapter) => ({
    ...chapter,
    ...chapterProgress(state, chapter.sinId, chapter.number),
  }));
}

export { courtDemons, demonById, demonsForSin };
