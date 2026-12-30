export type MentalModel = {
  id: string;
  slug: string;
  title: string;
  essence: string;
  whenToUse: string;
  howToApply: string;
  trap: string;
  example: string;
  updatedAt: string;
};

export type Note = {
  id: string;
  title: string;
  body: string;
  tags: string[];
  links: string[];
  createdAt: string;
  updatedAt: string;
};

export type JournalEntry = {
  id: string;
  title: string;
  body: string;
  createdAt: string;
  updatedAt: string;
};

export type Contact = {
  id: string;
  name: string;
  role: string;
  circle: string;
  phone: string;
  email: string;
  lastContact: string;
  nextStep: string;
  followUp: string;
  notes: string;
  updatedAt: string;
};

export type LedgerItem = {
  id: string;
  name: string;
  kind: "asset" | "liability";
  amount: number;
};

export type CashflowItem = {
  id: string;
  month: string;
  kind: "income" | "expense";
  category: string;
  title: string;
  amount: number;
};

export type Subscription = {
  id: string;
  name: string;
  amount: number;
  cycle: "month" | "year";
  nextCharge: string;
  active: boolean;
};

export type FinanceState = {
  ledger: LedgerItem[];
  cashflow: CashflowItem[];
  subscriptions: Subscription[];
};

export type LinkKind = "note-model" | "note-person" | "note-note" | "person-model";

export type EntityLink = {
  id: string;
  kind: LinkKind;
  fromId: string;
  toId: string;
  createdAt: string;
};

export type Drill = {
  id: string;
  modelId: string;
  situation: string;
  conclusion: string;
  createdAt: string;
};

export type QuestId =
  | "drill-inversion"
  | "close-contact"
  | "audit-subscriptions"
  | "bind-triangle"
  | "first-workout"
  | "take-supplements"
  | "answer-system"
  | "confess-enemy";

export type Quest = {
  id: QuestId;
  title: string;
  brief: string;
  territory: "mind" | "memory" | "bonds" | "balance" | "body";
};

export type Rank = "E" | "D" | "C" | "B" | "A" | "S" | "S+" | "S++";

export type WorkoutKind = "сила" | "выносливость" | "мобильность" | "прогулка";

export type Workout = {
  id: string;
  date: string;
  kind: WorkoutKind;
  minutes: number;
  intensity: 1 | 2 | 3 | 4 | 5;
  note: string;
  createdAt: string;
};

export type Supplement = {
  id: string;
  name: string;
  dose: string;
  timesPerDay: number;
  purpose: string;
  active: boolean;
};

export type SupplementLog = {
  id: string;
  supplementId: string;
  date: string;
};

export type BodyState = {
  workouts: Workout[];
  supplements: Supplement[];
  logs: SupplementLog[];
};

export type ChronicleEntry = {
  id: string;
  at: string;
  text: string;
  xp: number;
};

export type VoiceTurn = {
  id: string;
  at: string;
  speaker: "system" | "user";
  text: string;
};

export type GameEventKind =
  | "enter"
  | "capture"
  | "drill"
  | "note"
  | "contact"
  | "ledger"
  | "workout"
  | "supplement"
  | "reply"
  | "confess"
  | "trial"
  | "journal"
  | "rank"
  | "path"
  | "loot";

export type EquipSlot = "weapon" | "armor" | "bracers" | "relic";

export type ItemId = string;

export type PathId =
  | "shadow-hunter"
  | "gate-blade"
  | "pathfinder"
  | "lich"
  | "assassin"
  | "wound-priest"
  | "undead-lord"
  | "berserker"
  | "alchemist"
  | "necromancer"
  | "warden"
  | "archmage"
  | "shadow-monarch"
  | "discipline-paladin"
  | "summoner"
  | "monarch"
  | "debt-eater"
  | "bond-keeper"
  | "gate-lord"
  | "chronicler"
  | "shadow-treasurer"
  | "absolute"
  | "judge"
  | "nameless-shadow";

export type BossId =
  | "delay"
  | "tails"
  | "void"
  | "fog"
  | "sleep"
  | "mirror"
  | "tomorrow"
  | "empty-day";

export type ConfessionAnswer = {
  question: string;
  answer: string;
  truth: string;
  at: string;
};

export type PlayerState = {
  pinHash: string;
  hideBalances: boolean;
  plan: "free" | "pro";
  paywallSeen: boolean;
  storySeen: boolean;
  guideSeen: boolean;
  decay: number;
  ascensionRank: Rank | "";
  bossIntros: BossId[];
  confessions: Partial<Record<BossId, ConfessionAnswer[]>>;
  demonTrials: Record<string, ConfessionAnswer[]>;
  trialSummaries: Record<string, string>;
  demonHits: Record<string, number>;
  demonIntros: string[];
  sagaRead: string[];
  activeDemon: string;
  drills: Drill[];
  links: EntityLink[];
  completedQuests: QuestId[];
  xp: number;
  friendship: number;
  friendRestored: boolean;
  silenceStarted: boolean;
  lastVoiceAt: string;
  lastVoiceText: string;
  chronicle: ChronicleEntry[];
  voiceLog: VoiceTurn[];
  streak: number;
  lastActionDate: string;
  hp: number;
  penalties: number;
  bossHits: Partial<Record<BossId, number>>;
  ownedItems: ItemId[];
  equipped: Partial<Record<EquipSlot, ItemId>>;
  paths: PathId[];
  pathRank: Rank | "";
  dailyDate: string;
  dailyKinds: GameEventKind[];
  penaltyDate: string;
  activeBattle: BossId | "";
  battleLog: string[];
  combatEpoch: number;
  battleHitDates: string[];
  lastVictory: BossId | "";
  replyXpDate: string;
  paidOrders: string[];
};

export type AppState = {
  models: MentalModel[];
  notes: Note[];
  journal: JournalEntry[];
  contacts: Contact[];
  finance: FinanceState;
  body: BodyState;
  player: PlayerState;
};

export type TerritoryId = "mind" | "memory" | "bonds" | "balance" | "body";

export type TerritoryStatus = {
  id: TerritoryId;
  title: string;
  metric: string;
  integrity: number;
  href: string;
};
