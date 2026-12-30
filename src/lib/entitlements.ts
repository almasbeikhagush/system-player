import type { AppState } from "../types";

export const freeLimits = {
  notes: 12,
  contacts: 8,
  models: 5,
};

export function isPro(state: AppState) {
  return state.player.plan === "pro";
}

export function canAddNote(state: AppState) {
  return isPro(state) || state.notes.length < freeLimits.notes;
}

export function canAddContact(state: AppState) {
  return isPro(state) || state.contacts.length < freeLimits.contacts;
}

export function canAddModel(state: AppState) {
  return isPro(state) || state.models.length < freeLimits.models;
}

export function canOpenGraph(state: AppState) {
  return isPro(state) || state.player.links.length < 6;
}

export function shouldShowPaywall(state: AppState) {
  if (state.player.plan === "pro" || state.player.paywallSeen) return false;
  const linked = state.notes.some((note) => note.links.length > 0);
  const balanced = state.finance.ledger.length > 0;
  return linked || balanced;
}
