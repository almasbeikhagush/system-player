import { bosses } from "../data/raid";
import { todayKey } from "./ids";
import { monthlyCost } from "./money";
import type { AppState, BossId, Quest, Rank, TerritoryStatus } from "../types";

export const ranks: Rank[] = ["E", "D", "C", "B", "A", "S", "S+", "S++"];

export const rankXp: Record<Rank, number> = {
  E: 0,
  D: 40,
  C: 90,
  B: 160,
  A: 250,
  S: 360,
  "S+": 500,
  "S++": 700,
};

export const quests: Quest[] = [
  {
    id: "drill-inversion",
    title: "Разбери два решения, одно через инверсию",
    brief: "Нужны два разбора. Один из них — через инверсию: чем решение может гарантированно навредить.",
    territory: "mind",
  },
  {
    id: "close-contact",
    title: "Закрой два хвоста по контактам",
    brief: "Сегодня отметь разговор и следующий шаг у двух людей. Один хвост больше не закрывает квест.",
    territory: "bonds",
  },
  {
    id: "audit-subscriptions",
    title: "Назови две утечки в балансе",
    brief: "Добавь две подписки или одну подписку и две записи в балансе.",
    territory: "balance",
  },
  {
    id: "bind-triangle",
    title: "Свяжи две заметки с человеком и моделью",
    brief: "Две записи должны держать и контакт, и правило решения.",
    territory: "memory",
  },
  {
    id: "first-workout",
    title: "Проведи две тренировки",
    brief: "Запиши два занятия: вид, минуты и насколько было тяжело.",
    territory: "body",
  },
  {
    id: "take-supplements",
    title: "Отметь весь режим за сегодня",
    brief: "Добавь добавку, если её ещё нет, и отметь все активные приёмы за сегодня.",
    territory: "body",
  },
  {
    id: "answer-system",
    title: "Ответь системе пять раз честно",
    brief: "Нужны пять ответов, каждый не короче двух фраз. Короткое слово Система не считает.",
    territory: "mind",
  },
  {
    id: "confess-enemy",
    title: "Пройди испытание босса греха",
    brief: "После демонов двора открой бой с боссом греха и ответь на пять вопросов. Можно коротко. Последний ответ закрывает главу.",
    territory: "mind",
  },
];

function clamp(value: number) {
  return Math.max(0, Math.min(100, Math.round(value)));
}

export function idleDecay(state: AppState) {
  return Math.max(0, Math.min(64, state.player.decay ?? 0));
}

function daysAgo(days: number) {
  const date = new Date();
  date.setDate(date.getDate() - days);
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

export function bodyIntegrity(state: AppState) {
  const weekStart = daysAgo(6);
  const weekWorkouts = state.body.workouts.filter((item) => item.date >= weekStart);
  const minutes = weekWorkouts.reduce((sum, item) => sum + item.minutes, 0);
  const training = Math.min(70, weekWorkouts.length * 12 + minutes / 6);
  const active = state.body.supplements.filter((item) => item.active);
  const today = todayKey();
  const taken = active.filter((item) =>
    state.body.logs.some((log) => log.supplementId === item.id && log.date === today),
  ).length;
  const fuel = active.length ? (taken / active.length) * 30 : state.body.workouts.length ? 8 : 0;
  return clamp(training + fuel - idleDecay(state));
}

export function bodyStats(state: AppState) {
  const strength = state.body.workouts
    .filter((item) => item.kind === "сила")
    .reduce((sum, item) => sum + item.minutes * item.intensity, 0);
  const endurance = state.body.workouts
    .filter((item) => item.kind === "выносливость" || item.kind === "прогулка")
    .reduce((sum, item) => sum + item.minutes * item.intensity, 0);
  const mobility = state.body.workouts
    .filter((item) => item.kind === "мобильность")
    .reduce((sum, item) => sum + item.minutes * item.intensity, 0);
  const decay = idleDecay(state);
  return {
    strength: clamp(strength / 4 - decay),
    endurance: clamp(endurance / 4 - decay),
    mobility: clamp(mobility / 3 - decay),
    recovery: bodyIntegrity(state),
  };
}

export function territoryStatuses(state: AppState): TerritoryStatus[] {
  const today = todayKey();
  const linkedNotes = state.notes.filter((note) => note.links.length > 0).length;
  const memory = state.notes.length ? (linkedNotes / state.notes.length) * 100 : 0;

  const overdue = state.contacts.filter(
    (contact) => contact.followUp && contact.followUp <= today,
  ).length;
  const prepared = state.contacts.filter((contact) => contact.nextStep.trim()).length;
  const bonds = state.contacts.length
    ? (prepared / state.contacts.length) * 100 - overdue * 12
    : 8;

  const assets = state.finance.ledger.filter((item) => item.kind === "asset");
  const expenses = state.finance.cashflow.filter((item) => item.kind === "expense");
  const monthExpense = expenses.reduce((sum, item) => sum + item.amount, 0);
  const liquid = assets.reduce((sum, item) => sum + item.amount, 0);
  const cushion = monthExpense > 0 ? Math.min(100, (liquid / monthExpense) * 25) : assets.length ? 40 : 0;
  const audited = state.finance.subscriptions.length ? 30 : 0;
  const balance = cushion + audited + (state.finance.ledger.length ? 20 : 0);

  const mind = state.models.length * 12 + state.player.drills.length * 14;

  return [
    {
      id: "mind",
      title: "Мышление",
      metric: "Разборы решений",
      integrity: clamp(mind - idleDecay(state)),
      href: "/models",
    },
    {
      id: "memory",
      title: "Память",
      metric: "Связность заметок",
      integrity: clamp(memory - idleDecay(state)),
      href: "/notes",
    },
    {
      id: "bonds",
      title: "Связи",
      metric: "Свежесть связей",
      integrity: clamp(bonds - idleDecay(state)),
      href: "/crm",
    },
    {
      id: "balance",
      title: "Баланс",
      metric: "Запас прочности",
      integrity: clamp(balance - idleDecay(state)),
      href: "/finance",
    },
    {
      id: "body",
      title: "Тело",
      metric: "Тренировки и БАДы",
      integrity: bodyIntegrity(state),
      href: "/body",
    },
  ];
}

export function territoryAverage(state: AppState) {
  const items = territoryStatuses(state);
  return items.reduce((sum, item) => sum + item.integrity, 0) / items.length;
}

export function xpRank(state: AppState): Rank {
  const xp = state.player.xp;
  const average = territoryAverage(state);
  const body = bodyIntegrity(state);
  if (xp >= rankXp["S++"] && average >= 78 && body >= 70) return "S++";
  if (xp >= rankXp["S+"] && average >= 72 && body >= 55) return "S+";
  if (xp >= rankXp.S && average >= 68) return "S";
  if (xp >= rankXp.A && average >= 55) return "A";
  if (xp >= rankXp.B && average >= 42) return "B";
  if (xp >= rankXp.C && average >= 28) return "C";
  if (xp >= rankXp.D) return "D";
  return "E";
}

export function bossTotalHp(id: BossId) {
  const boss = bosses.find((item) => item.id === id);
  if (!boss) return 0;
  return boss.hp + boss.minions.reduce((sum, minion) => sum + minion.hp, 0);
}

export function bossDefeated(state: AppState, id: BossId) {
  return (state.player.bossHits?.[id] ?? 0) >= bossTotalHp(id);
}

export function rankBoss(rank: Rank) {
  return bosses.find((boss) => boss.rank === rank) ?? bosses[0];
}

export function hunterLevel(state: AppState) {
  return Math.max(1, Math.min(60, 1 + Math.floor(state.player.xp / 12)));
}

export function hunterRank(state: AppState): Rank {
  const earned = xpRank(state);
  let rank: Rank = "E";
  for (let index = 0; index < ranks.length; index += 1) {
    const current = ranks[index];
    const next = ranks[index + 1];
    rank = current;
    if (!next) return current;
    const boss = rankBoss(current);
    const canRise =
      bossDefeated(state, boss.id) && ranks.indexOf(earned) >= ranks.indexOf(next);
    if (!canRise) return current;
  }
  return rank;
}

export function nextRank(rank: Rank): Rank | null {
  const index = ranks.indexOf(rank);
  return ranks[index + 1] ?? null;
}

export function rankProgress(state: AppState) {
  const rank = hunterRank(state);
  const next = nextRank(rank);
  if (!next) return { rank, next, current: state.player.xp, needed: state.player.xp, ratio: 1 };
  const floor = rankXp[rank];
  const ceil = rankXp[next];
  const span = Math.max(1, ceil - floor);
  return {
    rank,
    next,
    current: state.player.xp,
    needed: ceil,
    ratio: Math.max(0, Math.min(1, (state.player.xp - floor) / span)),
  };
}

export function isSRankOrHigher(rank: Rank) {
  return rank === "S" || rank === "S+" || rank === "S++";
}

export function systemIsSilent(state: AppState) {
  return (state.player.silenceStarted || isSRankOrHigher(hunterRank(state))) && !state.player.friendRestored;
}

export function estimateXp(state: AppState) {
  return (
    state.notes.length * 8 +
    state.player.drills.length * 14 +
    state.contacts.length * 6 +
    state.finance.ledger.length * 5 +
    state.body.workouts.length * 12 +
    state.body.logs.length * 3 +
    state.player.voiceLog.filter((turn) => turn.speaker === "user").length * 2
  );
}

export function monthlyBurn(state: AppState) {
  return state.finance.subscriptions
    .filter((item) => item.active)
    .reduce((sum, item) => sum + monthlyCost(item.amount, item.cycle), 0);
}

export function netWorth(state: AppState) {
  return state.finance.ledger.reduce(
    (sum, item) => sum + (item.kind === "asset" ? item.amount : -item.amount),
    0,
  );
}

export function questProgress(state: AppState, questId: Quest["id"]) {
  if (questId === "drill-inversion") {
    return (
      state.player.drills.length >= 2 &&
      state.player.drills.some((drill) => drill.modelId === "model-inversion")
    );
  }
  if (questId === "close-contact") {
    const today = todayKey();
    return (
      state.contacts.filter((contact) => contact.lastContact === today && contact.nextStep.trim()).length >= 2
    );
  }
  if (questId === "audit-subscriptions") {
    return (
      state.finance.subscriptions.length >= 2 ||
      (state.finance.subscriptions.length >= 1 && state.finance.ledger.length >= 2)
    );
  }
  if (questId === "first-workout") {
    return state.body.workouts.length >= 2;
  }
  if (questId === "take-supplements") {
    const today = todayKey();
    const active = state.body.supplements.filter((item) => item.active);
    if (!active.length) return false;
    return active.every((item) =>
      state.body.logs.some((log) => log.supplementId === item.id && log.date === today),
    );
  }
  if (questId === "answer-system") {
    return state.player.voiceLog.filter((turn) => turn.speaker === "user" && turn.text.trim().length >= 36).length >= 5;
  }
  if (questId === "confess-enemy") {
    const enemy = rankBoss(hunterRank(state));
    return (state.player.confessions?.[enemy.id]?.length ?? 0) >= 5;
  }
  return (
    state.notes.filter((note) => {
      const hasPerson = note.links.some((id) => state.contacts.some((contact) => contact.id === id));
      const hasModel = note.links.some((id) => state.models.some((model) => model.id === id));
      return hasPerson && hasModel;
    }).length >= 2
  );
}

export function openQuestIds(state: AppState) {
  return quests
    .filter((quest) => !questProgress(state, quest.id))
    .map((quest) => quest.id);
}
