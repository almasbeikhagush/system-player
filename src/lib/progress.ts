import { hunterRank, isSRankOrHigher, systemIsSilent } from "./game";
import { newId, nowIso, todayKey } from "./ids";
import { applyIdlePenalty, gearPower, pathPower, recoverDecay, resolveRaid } from "./raid";
import { changeAfterMove } from "./change";
import { composeSystemLine, farewellLine, localCompanionReply, restoredLine } from "./voice";
import type { AppState, GameEventKind } from "../types";

const xpByEvent: Record<GameEventKind, number> = {
  enter: 0,
  capture: 8,
  drill: 14,
  note: 6,
  contact: 6,
  ledger: 5,
  workout: 12,
  supplement: 3,
  reply: 2,
  confess: 4,
  trial: 6,
  journal: 6,
  rank: 0,
  path: 0,
  loot: 0,
};

function bumpStreak(state: AppState) {
  const today = todayKey();
  if (state.player.lastActionDate === today) return state.player.streak || 1;
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const month = String(yesterday.getMonth() + 1).padStart(2, "0");
  const day = String(yesterday.getDate()).padStart(2, "0");
  const key = `${yesterday.getFullYear()}-${month}-${day}`;
  if (state.player.lastActionDate === key) return (state.player.streak || 0) + 1;
  return 1;
}

function pushVoice(state: AppState, speaker: "system" | "user", text: string): AppState {
  if (!text) return state;
  return {
    ...state,
    player: {
      ...state.player,
      lastVoiceAt: nowIso(),
      lastVoiceText: speaker === "system" ? text : state.player.lastVoiceText,
      voiceLog: [
        { id: newId("voice"), at: nowIso(), speaker, text },
        ...state.player.voiceLog,
      ].slice(0, 40),
    },
  };
}

export function applyProgress(
  state: AppState,
  event: GameEventKind,
  detail: string,
  speak = true,
): AppState {
  const prepared = applyIdlePenalty(state);
  const beforeRank = hunterRank(prepared);
  const today = todayKey();
  const replyAlreadyPaid = event === "reply" && prepared.player.replyXpDate === today;
  const bonus = pathPower(prepared).xp + gearPower(prepared).xp;
  const rawXp = replyAlreadyPaid ? 0 : xpByEvent[event] + (event === "enter" || event === "path" ? 0 : bonus);
  const xp = prepared.player.hp < 30 ? Math.floor(rawXp / 2) : rawXp;
  const silent = systemIsSilent(prepared);
  state = prepared;
  let next: AppState = {
    ...state,
    player: {
      ...state.player,
      xp: state.player.xp + xp,
      friendship: Math.min(100, state.player.friendship + (event === "reply" ? 4 : event === "enter" ? 0 : 1)),
      streak: event === "enter" || event === "path" ? state.player.streak : bumpStreak(state),
      lastActionDate: event === "enter" || event === "path" ? state.player.lastActionDate : today,
      replyXpDate: event === "reply" && !replyAlreadyPaid ? today : state.player.replyXpDate,
      chronicle:
        event === "enter"
          ? state.player.chronicle
          : [
              {
                id: newId("story"),
                at: nowIso(),
                text: detail,
                xp,
              },
              ...state.player.chronicle,
            ].slice(0, 60),
    },
  };

  const victoryBefore = next.player.lastVictory;
  next = resolveRaid(next, event);
  if (event !== "enter" && event !== "path" && event !== "rank" && event !== "loot") {
    next = recoverDecay(next);
  }
  if (event !== "enter" && event !== "path" && event !== "loot") {
    next = {
      ...next,
      player: {
        ...next.player,
        chronicle: [
          {
            id: newId("story"),
            at: nowIso(),
            text: changeAfterMove(event),
            xp: 0,
          },
          ...next.player.chronicle,
        ].slice(0, 60),
      },
    };
  }
  const won = Boolean(next.player.lastVictory && next.player.lastVictory !== victoryBefore);

  const afterRank = hunterRank(next);
  if (afterRank !== beforeRank) {
    next = {
      ...next,
      player: {
        ...next.player,
        chronicle: [
          {
            id: newId("story"),
            at: nowIso(),
            text: `Ранг стал ${afterRank}. Открывается история вознесения.`,
            xp: 0,
          },
          ...next.player.chronicle,
        ].slice(0, 60),
      },
    };
  }

  if (!next.player.silenceStarted && isSRankOrHigher(afterRank) && !next.player.friendRestored) {
    next = {
      ...next,
      player: { ...next.player, silenceStarted: true },
    };
    next = pushVoice(next, "system", farewellLine());
    return next;
  }

  if (!speak || silent || systemIsSilent(next)) return next;

  if (won) return pushVoice(next, "system", next.player.lastVoiceText);
  const line = composeSystemLine(next, afterRank !== beforeRank ? "rank" : event, `${detail}${next.player.xp}`);
  return pushVoice(next, "system", line);
}

export function applyUserTurn(state: AppState, text: string): AppState {
  if (systemIsSilent(state)) return state;
  const next = pushVoice(state, "user", text);
  return applyProgress(next, "reply", `Ты ответил системе: ${text}`, false);
}

export function applySystemReply(state: AppState, text: string): AppState {
  if (systemIsSilent(state) || !text.trim()) return state;
  return pushVoice(state, "system", text.trim());
}

export function applyUserReply(state: AppState, text: string): AppState {
  const next = applyUserTurn(state, text);
  if (systemIsSilent(next)) return next;
  return applySystemReply(next, localCompanionReply(next, text));
}

export function applyFriendRestore(state: AppState): AppState {
  const next: AppState = {
    ...state,
    player: {
      ...state.player,
      friendRestored: true,
      friendship: Math.max(state.player.friendship, 60),
    },
  };
  return pushVoice(next, "system", restoredLine());
}
