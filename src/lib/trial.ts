import { demonQuestions, DEMON_TRIAL_LENGTH, princeQuestions, PRINCE_TRIAL_LENGTH } from "../data/trials";
import { demonById } from "../data/courts";
import type { AppState, BossId, ConfessionAnswer } from "../types";

export function demonTrialList(state: AppState, id: string): ConfessionAnswer[] {
  return state.player.demonTrials?.[id] ?? [];
}

export function demonTrialCount(state: AppState, id: string) {
  return demonTrialList(state, id).length;
}

export function demonTrialReady(state: AppState, id: string) {
  return demonTrialCount(state, id) >= DEMON_TRIAL_LENGTH;
}

export function nextDemonQuestion(state: AppState, id: string) {
  const demon = demonById(id);
  if (!demon) return null;
  return demonQuestions(demon)[demonTrialCount(state, id)] ?? null;
}

export function princeTrialReady(state: AppState, id: BossId) {
  return (state.player.confessions?.[id]?.length ?? 0) >= PRINCE_TRIAL_LENGTH;
}

export function nextPrinceQuestion(state: AppState, id: BossId) {
  const done = state.player.confessions?.[id]?.length ?? 0;
  return princeQuestions(id)[done] ?? null;
}

export function trialSummaryOf(state: AppState, id: string) {
  return state.player.trialSummaries?.[id] ?? "";
}
