import type { AppState } from "../types";

const stamp = "2026-12-29T09:00:00.000Z";

export const seedState: AppState = {
  models: [
    {
      id: "model-pareto",
      slug: "pareto-80-20",
      title: "Парето 80/20",
      essence:
        "Большая часть результата обычно держится на малой части усилий, людей и задач.",
      whenToUse:
        "Когда список дел, контактов или расходов разросся и непонятно, за что браться.",
      howToApply:
        "Выпишите источники результата. Оставьте 20% действий, которые двигают систему, остальное сократите или отложите.",
      trap: "Не всякая пропорция равна 80/20. Сначала измерьте, потом режьте.",
      example:
        "Если три проекта дают почти весь доход или влияние, им принадлежит лучшее время недели.",
      updatedAt: stamp,
    },
    {
      id: "model-inversion",
      slug: "inversion",
      title: "Инверсия",
      essence:
        "Иногда проще понять, как гарантированно проиграть, и сознательно этого избегать.",
      whenToUse:
        "Когда прямой план звучит красиво, но риски ещё не названы.",
      howToApply:
        "Спросите: что разрушит заметку, связь, месяц или решение? Закройте эти дыры раньше, чем наращивать новое.",
      trap: "Инверсия не заменяет действие. Она только убирает очевидные способы себе навредить.",
      example:
        "Перед новой подпиской спросите, через полгода она будет кормить систему или тихо съедать внимание и деньги.",
      updatedAt: stamp,
    },
    {
      id: "model-survivorship",
      slug: "survivorship-bias",
      title: "Ошибка выжившего",
      essence:
        "Мы видим тех, кто дошёл, и почти не видим тех, кто исчез по дороге.",
      whenToUse:
        "Когда чужой успех, витрина или громкий кейс начинают диктовать ваши решения.",
      howToApply:
        "Ищите скрытую выборку: кто пробовал то же самое и не получил результата. Сверяйте совет с полной картиной.",
      trap: "Один яркий пример не равен правилу. Особенно в деньгах, карьере и публичности.",
      example:
        "История человека, который бросил всё ради одного рычага, молчит о тех, кто сделал то же и остался ни с чем.",
      updatedAt: stamp,
    },
  ],
  journal: [],
  notes: [
    {
      id: "20261229-leverage-vs-time",
      title: "Рычаг важнее часов",
      body: "Время конечно, рычаг — нет. Час, потраченный на систему, заметку или связь, может работать дольше, чем час ручной занятости.\n\nСвязанные модели: [[pareto-80-20]], [[inversion]].\n\nВопрос на неделю: какое одно действие увеличит рычаг, даже если сегодня оно не выглядит срочным?",
      tags: ["рычаг", "время", "система"],
      links: ["model-pareto", "model-inversion"],
      createdAt: stamp,
      updatedAt: stamp,
    },
  ],
  contacts: [],
  finance: {
    ledger: [],
    cashflow: [],
    subscriptions: [],
  },
  body: {
    workouts: [],
    supplements: [],
    logs: [],
  },
  player: {
    pinHash: "",
    hideBalances: false,
    plan: "free",
    paywallSeen: false,
    storySeen: false,
    guideSeen: false,
    decay: 0,
    ascensionRank: "E",
    bossIntros: [],
    confessions: {},
    demonTrials: {},
    trialSummaries: {},
    demonHits: {},
    demonIntros: [],
    sagaRead: [],
    activeDemon: "",
    drills: [],
    xp: 8,
    friendship: 8,
    friendRestored: false,
    silenceStarted: false,
    lastVoiceAt: "",
    lastVoiceText: "Штаб открыт. Я твой спутник. Покажи ход, и я пойду рядом.",
    chronicle: [
      {
        id: "story-seed",
        at: stamp,
        text: "Ты переродился. Тебе дана возможность изменить свой мир.",
        xp: 0,
      },
    ],
    voiceLog: [
      {
        id: "voice-seed",
        at: stamp,
        speaker: "system",
        text: "Штаб открыт. Я твой спутник. Покажи ход, и я пойду рядом.",
      },
    ],
    streak: 0,
    lastActionDate: "",
    hp: 100,
    penalties: 0,
    bossHits: {},
    ownedItems: [],
    equipped: {},
    paths: [],
    pathRank: "",
    dailyDate: "",
    dailyKinds: [],
    penaltyDate: "",
    activeBattle: "",
    battleLog: [],
    combatEpoch: 3,
    battleHitDates: [],
    lastVictory: "",
    replyXpDate: "",
    paidOrders: [],
    links: [
      {
        id: "link-seed-pareto",
        kind: "note-model",
        fromId: "20261229-leverage-vs-time",
        toId: "model-pareto",
        createdAt: stamp,
      },
      {
        id: "link-seed-inversion",
        kind: "note-model",
        fromId: "20261229-leverage-vs-time",
        toId: "model-inversion",
        createdAt: stamp,
      },
    ],
    completedQuests: [],
  },
};
