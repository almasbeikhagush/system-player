import { bosses, chapters, gear, pathById, pathsForRank, rivals } from "../data/raid";
import { confessionReady } from "./confess";
import { currentCourtDemon, demonById, demonDead, demonsCleared } from "./court";
import { bossDefeated, hunterLevel, hunterRank, rankBoss } from "./game";
import { todayKey } from "./ids";
import type { AppState, BossId, GameEventKind, ItemId, PathId } from "../types";

const oldBossTotals: Record<BossId, number> = {
  delay: 120,
  tails: 126,
  void: 138,
  fog: 136,
  sleep: 164,
  mirror: 176,
  tomorrow: 214,
  "empty-day": 242,
};

export function pathPower(state: AppState) {
  return state.player.paths.reduce(
    (sum, id) => {
      const path = pathById(id);
      return {
        xp: sum.xp + (path?.xp ?? 0),
        damage: sum.damage + (path?.damage ?? 0),
        hp: sum.hp + (path?.hp ?? 0),
      };
    },
    { xp: 0, damage: 0, hp: 0 },
  );
}

export function gearPower(state: AppState) {
  return Object.values(state.player.equipped).reduce(
    (sum, id) => {
      const item = id ? gear.find((row) => row.id === id) : undefined;
      return {
        xp: sum.xp + (item?.xp ?? 0) - (item?.debuffXp ?? 0),
        damage: sum.damage + (item?.damage ?? 0) - (item?.debuffDamage ?? 0),
        hp: sum.hp + (item?.hp ?? 0) - (item?.debuffHp ?? 0),
      };
    },
    { xp: 0, damage: 0, hp: 0 },
  );
}

export function maxHp(state: AppState) {
  return Math.max(40, 100 + pathPower(state).hp + gearPower(state).hp - Math.floor((state.player.decay ?? 0) / 2));
}

export function bossDamage(state: AppState, id: BossId) {
  return state.player.bossHits[id] ?? 0;
}

export function bossStatus(state: AppState, id: BossId) {
  const boss = bosses.find((item) => item.id === id)!;
  const damage = bossDamage(state, id);
  const minionTotal = boss.minions.reduce((sum, minion) => sum + minion.hp, 0);
  const total = boss.hp + minionTotal;
  const left = Math.max(0, total - damage);
  const minions = boss.minions.map((minion, index) => {
    const before = boss.minions.slice(0, index).reduce((sum, item) => sum + item.hp, 0);
    const taken = Math.max(0, Math.min(minion.hp, damage - before));
    return { ...minion, left: minion.hp - taken, dead: taken >= minion.hp };
  });
  const bossLeft = Math.max(0, boss.hp - Math.max(0, damage - minionTotal));
  return {
    boss,
    damage,
    total,
    left,
    minions,
    bossLeft,
    dead: left <= 0,
    ratio: total ? left / total : 0,
  };
}

export function livingBosses(state: AppState) {
  return bosses.map((boss) => bossStatus(state, boss.id)).filter((item) => !item.dead);
}

export function currentEnemy(state: AppState) {
  return rankBoss(hunterRank(state));
}

export function canFight(state: AppState, id: BossId) {
  const enemy = currentEnemy(state);
  return enemy.id === id && !bossDefeated(state, id);
}

export function battleAccess(state: AppState, id: BossId) {
  const boss = bosses.find((item) => item.id === id);
  if (!boss) return "Этого врага нет.";
  if (bossDefeated(state, id)) return "Этот враг уже пал.";
  const rank = hunterRank(state);
  if (boss.rank !== rank) {
    return `Ранг ${rank} дерётся только с врагом своего ранга. ${boss.name} ждёт ранг ${boss.rank}.`;
  }
  if (pendingPathChoices(state).length) {
    return "Сначала выбери путь этого ранга. Без пути бой не открывается.";
  }
  if (!demonsCleared(state, id)) {
    const demon = currentCourtDemon(state);
    return demon
      ? `Сначала срази демонов двора. Сейчас тебя ждёт ${demon.name}. Потом откроется босс греха.`
      : "Сначала пройди демонов двора. Босс греха открывается после них.";
  }
  return "";
}

export function currentBattleStep(state: AppState, id: BossId) {
  const status = bossStatus(state, id);
  const boss = status.boss;
  if (status.dead) return null;
  const livingMinion = status.minions.find((minion) => !minion.dead);
  if (livingMinion) {
    const index = status.minions.findIndex((minion) => minion.id === livingMinion.id);
    return boss.steps[Math.min(index, boss.steps.length - 1)];
  }
  if (status.bossLeft > Math.ceil(boss.hp / 2) && boss.steps.length > 4) {
    return boss.steps[3];
  }
  return boss.steps[boss.steps.length - 1];
}

export function stepIsReady(state: AppState, step: { nextDay?: boolean } | null) {
  if (!step?.nextDay) return true;
  const today = todayKey();
  return state.player.battleHitDates.some((date) => date !== today);
}

function clearPrematureBossHits(state: AppState): AppState {
  const nextHits = { ...state.player.bossHits };
  let changed = false;
  for (const boss of bosses) {
    const hits = nextHits[boss.id] ?? 0;
    const total = boss.hp + boss.minions.reduce((sum, minion) => sum + minion.hp, 0);
    if (hits > 0 && hits < total && !demonsCleared(state, boss.id)) {
      nextHits[boss.id] = 0;
      changed = true;
    }
  }
  if (!changed && (state.player.combatEpoch ?? 0) >= 5) return state;
  return {
    ...state,
    player: {
      ...state.player,
      combatEpoch: 5,
      bossHits: nextHits,
    },
  };
}

export function migrateCombat(state: AppState): AppState {
  if ((state.player.combatEpoch ?? 0) >= 4) {
    return clearPrematureBossHits({
      ...state,
      journal: state.journal ?? [],
      player: {
        ...state.player,
        combatEpoch: Math.max(state.player.combatEpoch ?? 0, 4),
        battleHitDates: state.player.battleHitDates ?? [],
        lastVictory: state.player.lastVictory ?? "",
        replyXpDate: state.player.replyXpDate ?? "",
        paidOrders: state.player.paidOrders ?? [],
        confessions: state.player.confessions ?? {},
        demonTrials: state.player.demonTrials ?? {},
        trialSummaries: state.player.trialSummaries ?? {},
        demonHits: state.player.demonHits ?? {},
        demonIntros: state.player.demonIntros ?? [],
        sagaRead: state.player.sagaRead ?? [],
        activeDemon: state.player.activeDemon ?? "",
      },
    });
  }
  if ((state.player.combatEpoch ?? 0) >= 3) {
    const nextHits = { ...state.player.bossHits };
    for (const boss of bosses) {
      const hits = nextHits[boss.id] ?? 0;
      if (hits >= oldBossTotals[boss.id]) {
        nextHits[boss.id] = boss.hp + boss.minions.reduce((sum, minion) => sum + minion.hp, 0);
      }
    }
    return clearPrematureBossHits({
      ...state,
      journal: state.journal ?? [],
      player: {
        ...state.player,
        combatEpoch: 4,
        bossHits: nextHits,
        battleHitDates: state.player.battleHitDates ?? [],
        lastVictory: state.player.lastVictory ?? "",
        replyXpDate: state.player.replyXpDate ?? "",
        paidOrders: state.player.paidOrders ?? [],
        confessions: state.player.confessions ?? {},
        demonTrials: state.player.demonTrials ?? {},
        trialSummaries: state.player.trialSummaries ?? {},
        demonHits: state.player.demonHits ?? {},
        demonIntros: state.player.demonIntros ?? [],
        sagaRead: state.player.sagaRead ?? [],
        activeDemon: state.player.activeDemon ?? "",
      },
    });
  }
  return clearPrematureBossHits({
    ...state,
    journal: state.journal ?? [],
    player: {
      ...state.player,
      combatEpoch: 4,
      bossHits: {},
      ownedItems: [],
      equipped: {},
      paths: [],
      pathRank: "",
      activeBattle: "",
      battleLog: ["Старый след боя сброшен. Ранг снова считается от врага текущего ранга."],
      battleHitDates: [],
      lastVictory: "",
      replyXpDate: "",
      friendRestored: false,
      silenceStarted: false,
      hp: Math.min(state.player.hp ?? 100, 100),
      paidOrders: state.player.paidOrders ?? [],
      confessions: {},
      demonTrials: {},
      trialSummaries: {},
      demonHits: {},
      demonIntros: [],
      sagaRead: [],
      activeDemon: "",
    },
  });
}

export function startDemonBattle(state: AppState, id: string): AppState {
  const demon = demonById(id);
  if (!demon || demonDead(state, id)) return state;
  if (demon.rank !== hunterRank(state)) return state;
  if (pendingPathChoices(state).length) return state;
  const current = currentCourtDemon(state);
  if (!current || current.id !== id) return state;
  return {
    ...state,
    player: {
      ...state.player,
      activeDemon: id,
      battleLog: [demon.history[0], ...state.player.battleLog].slice(0, 24),
    },
  };
}

export function startBattle(state: AppState, id: BossId): AppState {
  const denied = battleAccess(state, id);
  if (denied) return state;
  const boss = bosses.find((item) => item.id === id)!;
  return {
    ...state,
    player: {
      ...state.player,
      activeBattle: id,
      battleHitDates: [],
      lastVictory: "",
      battleLog: [boss.opening, ...state.player.battleLog].slice(0, 24),
    },
  };
}

export function chapterStatus(state: AppState) {
  return chapters.map((chapter) => {
    let done = false;
    if (chapter.id === "gate-weakness") {
      done = state.player.voiceLog.some((turn) => turn.speaker === "user") || state.notes.length > 1;
    }
    if (chapter.id === "salt-habit") {
      done = state.body.workouts.length >= 2;
    }
    if (chapter.id === "closed-floor") {
      done = state.player.drills.length >= 2;
    }
    if (chapter.id === "red-crack") {
      done = state.player.streak >= 3 && bosses.some((boss) => bossStatus(state, boss.id).dead);
    }
    return { ...chapter, done };
  });
}

export function pendingPathChoices(state: AppState) {
  const rank = hunterRank(state);
  if (state.player.pathRank === rank && state.player.paths.length) return [];
  if (state.player.paths.some((id) => pathById(id)?.rank === rank)) return [];
  return pathsForRank(rank);
}

export function hunterPower(state: AppState) {
  const path = pathPower(state);
  const items = gearPower(state);
  const fallen = bosses.filter((boss) => bossStatus(state, boss.id).dead).length;
  return Math.max(
    0,
    state.player.xp +
      path.damage * 8 +
      items.damage * 6 +
      fallen * 18 +
      state.player.streak * 4 -
      state.player.penalties * 12 -
      (state.player.decay ?? 0) * 3,
  );
}

export function leaderboard(state: AppState) {
  const idleBoost = state.player.lastActionDate && state.player.lastActionDate !== todayKey() ? 18 : 0;
  const rows = [
    ...rivals.map((rival) => ({
      name: rival.name,
      rank: rival.rank,
      power: rival.power + idleBoost,
      you: false,
    })),
    {
      name: "Ты",
      rank: hunterRank(state),
      power: hunterPower(state),
      you: true,
    },
  ];
  return rows.sort((left, right) => right.power - left.power);
}

function grant(state: AppState, id: ItemId): AppState {
  if (state.player.ownedItems.includes(id)) return state;
  return {
    ...state,
    player: {
      ...state.player,
      ownedItems: [...state.player.ownedItems, id],
    },
  };
}

function missedDays(lastActionDate: string, today: string) {
  const start = Date.parse(`${lastActionDate}T00:00:00`);
  const end = Date.parse(`${today}T00:00:00`);
  if (!Number.isFinite(start) || !Number.isFinite(end)) return 0;
  return Math.max(0, Math.round((end - start) / 86400000) - 1);
}

export function applyIdlePenalty(state: AppState): AppState {
  const today = todayKey();
  if (!state.player.lastActionDate || state.player.penaltyDate === today) return state;
  if (state.player.lastActionDate === today) return state;

  const missed = missedDays(state.player.lastActionDate, today);
  if (missed <= 0) return state;

  const soft = state.player.paths.includes("warden") || state.player.paths.includes("discipline-paladin");
  const priest = state.player.paths.includes("wound-priest") ? 4 : 0;
  const days = Math.min(7, missed);
  const hpLoss = Math.max(6, days * (soft ? 8 : 14) - priest);
  const xpLoss = days * (soft ? 5 : 10);
  const decayGain = days * (soft ? 4 : 8);
  const heal = days * (soft ? 5 : 10);
  const nextHits = { ...state.player.bossHits };
  for (const boss of bosses) {
    nextHits[boss.id] = Math.max(0, (nextHits[boss.id] ?? 0) - heal);
  }
  const nextDemonHits = { ...(state.player.demonHits ?? {}) };
  for (const id of Object.keys(nextDemonHits)) {
    nextDemonHits[id] = Math.max(0, (nextDemonHits[id] ?? 0) - heal);
  }

  const decay = Math.min(64, (state.player.decay ?? 0) + decayGain);
  const next = {
    ...state,
    player: {
      ...state.player,
      decay,
      hp: Math.max(0, state.player.hp - hpLoss),
      xp: Math.max(0, state.player.xp - xpLoss),
      streak: 0,
      penalties: state.player.penalties + days,
      bossHits: nextHits,
      demonHits: nextDemonHits,
      penaltyDate: today,
      lastVoiceText:
        days === 1
          ? "Ты пропустил день. Показатели упали. Ты стал слабее."
          : `Ты пропустил ${days} дн. Показатели упали. Ты стал слабее.`,
    },
  };

  return {
    ...next,
    player: {
      ...next.player,
      hp: Math.min(next.player.hp, maxHp(next)),
    },
  };
}

export function recoverDecay(state: AppState): AppState {
  const decay = state.player.decay ?? 0;
  if (decay <= 0) return state;
  return {
    ...state,
    player: {
      ...state.player,
      decay: Math.max(0, decay - 5),
    },
  };
}

export function applyTrialHit(
  state: AppState,
  target: { kind: "demon"; id: string } | { kind: "prince"; id: BossId },
  finished: boolean,
): AppState {
  if (target.kind === "demon") {
    const demon = demonById(target.id);
    if (!demon || demonDead(state, demon.id)) return state;
    const nextHits = { ...(state.player.demonHits ?? {}) };
    const current = nextHits[demon.id] ?? 0;
    const portion = Math.ceil(demon.hp / 3);
    nextHits[demon.id] = finished ? demon.hp : Math.min(demon.hp - 1, current + portion);
    const left = Math.max(0, demon.hp - nextHits[demon.id]);
    const fallen = left <= 0;
    const battleLog = [
      fallen
        ? demon.praise
        : `Ответ принят. ${demon.name} получает удар. Осталось ${left}.`,
      ...state.player.battleLog,
    ].slice(0, 24);
    let next: AppState = {
      ...state,
      player: {
        ...state.player,
        demonHits: nextHits,
        battleLog,
        activeDemon: fallen ? "" : demon.id,
        lastVoiceText: fallen ? demon.praise : state.player.lastVoiceText,
        xp: fallen ? state.player.xp + 12 : state.player.xp,
      },
    };
    if (fallen && demon.loot) next = grant(next, demon.loot);
    return next;
  }

  const enemy = bosses.find((item) => item.id === target.id);
  if (!enemy || bossDefeated(state, enemy.id)) return state;
  const total = enemy.hp + enemy.minions.reduce((sum, minion) => sum + minion.hp, 0);
  const nextHits = { ...state.player.bossHits };
  const current = nextHits[enemy.id] ?? 0;
  const portion = Math.ceil(total / 5);
  nextHits[enemy.id] = finished ? total : Math.min(total - 1, current + portion);
  const after = bossStatus({ ...state, player: { ...state.player, bossHits: nextHits } }, enemy.id);
  const fallen = after.dead;
  const battleLog = [
    fallen ? enemy.win : `Ответ принят. ${enemy.name} получает удар. Осталось ${after.left}.`,
    ...state.player.battleLog,
  ].slice(0, 24);
  let next: AppState = {
    ...state,
    player: {
      ...state.player,
      bossHits: nextHits,
      battleLog,
      lastVictory: fallen ? enemy.id : state.player.lastVictory,
      activeBattle: fallen ? "" : enemy.id,
      lastVoiceText: fallen ? enemy.win : state.player.lastVoiceText,
      xp: fallen ? state.player.xp + 20 : state.player.xp,
    },
  };
  if (fallen) next = grant(next, enemy.loot);
  return next;
}

export function resolveRaid(state: AppState, event: GameEventKind): AppState {
  if (
    event === "enter" ||
    event === "rank" ||
    event === "path" ||
    event === "loot" ||
    event === "confess" ||
    event === "trial" ||
    event === "journal"
  ) {
    return state;
  }

  const today = todayKey();
  const dailyKinds =
    state.player.dailyDate === today
      ? Array.from(new Set([...state.player.dailyKinds, event]))
      : [event];

  const path = pathPower(state);
  const items = gearPower(state);
  const enemy = currentEnemy(state);
  const demon = currentCourtDemon(state);
  if (demon && state.player.activeDemon === demon.id) {
    const stepHit = demon.step.events.includes(event);
    const nextDemonHits = { ...(state.player.demonHits ?? {}) };
    const battleLog = [...state.player.battleLog];
    let fallenDemon = false;
    if (stepHit) {
      const path = pathPower(state);
      const items = gearPower(state);
      let damage = 8 + path.damage + items.damage + Math.min(6, state.player.streak) + Math.floor(hunterLevel(state) / 3);
      damage = Math.max(3, damage - Math.floor((state.player.decay ?? 0) / 8));
      if (state.player.hp < 30) damage = Math.max(3, damage - 3);
      nextDemonHits[demon.id] = (nextDemonHits[demon.id] ?? 0) + damage;
      const left = Math.max(0, demon.hp - nextDemonHits[demon.id]);
      battleLog.unshift(`Ход принят. ${demon.name} получает ${damage} урона. Осталось ${left}.`);
      fallenDemon = left <= 0;
    } else {
      battleLog.unshift("Этот ход не бьёт текущего демона главы. Сделай то, что написано в квесте.");
    }
    let next: AppState = {
      ...state,
      player: {
        ...state.player,
        demonHits: nextDemonHits,
        dailyDate: today,
        dailyKinds,
        battleLog: battleLog.slice(0, 24),
        activeDemon: fallenDemon ? "" : state.player.activeDemon,
        lastVoiceText: fallenDemon ? demon.praise : state.player.lastVoiceText,
        hp: Math.min(maxHp(state), state.player.hp + (event === "workout" ? 12 : event === "supplement" ? 4 : 1)),
      },
    };
    if (fallenDemon && demon.loot) next = grant(next, demon.loot);
    if (fallenDemon) {
      next = {
        ...next,
        player: {
          ...next.player,
          xp: next.player.xp + 12,
          battleLog: [demon.praise, ...battleLog].slice(0, 24),
        },
      };
    }
    return next;
  }
  const step = currentBattleStep(state, enemy.id);
  const beforeFight = bossStatus(state, enemy.id);
  const hittingMinion = Boolean(beforeFight.minions.find((minion) => !minion.dead));
  let damage = 8 + path.damage + items.damage + Math.min(6, state.player.streak) + Math.floor(hunterLevel(state) / 3);
  damage = Math.max(3, damage - Math.floor((state.player.decay ?? 0) / 8));
  if (state.player.hp < 30) damage = Math.max(3, damage - 3);
  if (state.player.paths.includes("shadow-hunter") && enemy.id === "delay") damage += 2;
  if (state.player.paths.includes("lich") && (event === "note" || event === "drill")) damage += 2;
  if (state.player.paths.includes("assassin") && event === "contact") damage += 2;
  if (state.player.paths.includes("berserker") && event === "workout") damage += 3;
  if (state.player.paths.includes("alchemist") && event === "supplement") damage += 2;
  if (state.player.paths.includes("necromancer") && bosses.some((boss) => bossStatus(state, boss.id).dead)) damage += 4;
  if (state.player.paths.includes("debt-eater") && event === "ledger") damage += 2;
  if (state.player.paths.includes("bond-keeper") && event === "contact") damage += 2;
  if (state.player.paths.includes("shadow-treasurer") && event === "ledger") damage += 2;
  if (state.player.paths.includes("judge") && event === "drill") damage += 2;
  if (state.player.paths.includes("undead-lord") && hittingMinion) damage *= 2;

  const nextHits = { ...state.player.bossHits };
  const fallen: string[] = [];
  const battleLog = [...state.player.battleLog];
  const battleHitDates = [...state.player.battleHitDates];
  const fighting =
    state.player.activeBattle === enemy.id && canFight(state, enemy.id) && confessionReady(state, enemy.id);
  const stepHit = Boolean(step && step.events.includes(event) && stepIsReady(state, step));
  if (fighting && step?.nextDay && !stepIsReady(state, step)) {
    battleLog.unshift("Сатана ждёт завтрашний ход. Сегодняшний повтор серию не закрывает.");
  } else if (fighting && stepHit) {
    nextHits[enemy.id] = (nextHits[enemy.id] ?? 0) + damage;
    const after = bossStatus({ ...state, player: { ...state.player, bossHits: nextHits } }, enemy.id);
    const target = beforeFight.minions.find((minion) => !minion.dead)?.name ?? enemy.name;
    battleLog.unshift(`Ход принят. ${target} получает ${damage} урона. Осталось ${after.left}.`);
    if (!battleHitDates.includes(today)) battleHitDates.push(today);
    if (after.dead) fallen.push(enemy.name);
  } else if (fighting) {
    battleLog.unshift("Этот ход не бьёт текущий шаг. Сделай то, что написано в бое.");
  }

  let next: AppState = {
    ...state,
    player: {
      ...state.player,
      bossHits: nextHits,
      dailyDate: today,
      dailyKinds,
      battleLog: battleLog.slice(0, 24),
      battleHitDates,
      lastVictory: fallen.length ? enemy.id : state.player.lastVictory,
      activeBattle: fallen.length ? "" : state.player.activeBattle,
      hp: Math.min(
        maxHp(state),
        state.player.hp + (event === "workout" ? 12 : event === "supplement" ? 4 : 1),
      ),
    },
  };

  for (const boss of bosses) {
    if (bossStatus(next, boss.id).dead) next = grant(next, boss.loot);
  }

  if (fallen.length) {
    next = {
      ...next,
      player: {
        ...next.player,
        xp: next.player.xp + 20,
        lastVoiceText: enemy.win,
        battleLog: [enemy.win, ...battleLog].slice(0, 24),
      },
    };
  }

  return next;
}

export function syncOwnedGear(state: AppState): AppState {
  let next = state;
  for (const boss of bosses) {
    if (bossStatus(next, boss.id).dead) next = grant(next, boss.loot);
  }
  for (const demon of Object.keys(next.player.demonHits ?? {})) {
    const row = demonById(demon);
    if (row?.loot && demonDead(next, demon)) next = grant(next, row.loot);
  }
  return next;
}

export function choosePath(state: AppState, id: PathId): AppState {
  const offer = pendingPathChoices(state);
  if (!offer.some((path) => path.id === id)) return state;
  const rank = hunterRank(state);
  return {
    ...state,
    player: {
      ...state.player,
      paths: [...state.player.paths, id],
      pathRank: rank,
      hp: Math.min(maxHp({ ...state, player: { ...state.player, paths: [...state.player.paths, id] } }), state.player.hp + 6),
    },
  };
}

export function equipItem(state: AppState, id: ItemId): AppState {
  if (!state.player.ownedItems.includes(id)) return state;
  const item = gear.find((row) => row.id === id);
  if (!item) return state;
  return {
    ...state,
    player: {
      ...state.player,
      equipped: { ...state.player.equipped, [item.slot]: id },
      hp: Math.min(maxHp({ ...state, player: { ...state.player, equipped: { ...state.player.equipped, [item.slot]: id } } }), state.player.hp),
    },
  };
}
