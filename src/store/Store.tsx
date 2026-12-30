import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { seedState } from "../data/seed";
import { canAddContact, canAddModel, canAddNote } from "../lib/entitlements";
import {
  noteLinksFromCapture,
  parseCapture,
  resolveModels,
  resolvePeople,
} from "../lib/capture";
import { confessionList, honestAnswer, nextConfession } from "../lib/confess";
import { bossDefeated, estimateXp, systemIsSilent } from "../lib/game";
import { applyIdlePenalty, applyTrialHit, choosePath, equipItem, maxHp, migrateCombat, startBattle, startDemonBattle, syncOwnedGear } from "../lib/raid";
import { demonTrialList, demonTrialReady, nextDemonQuestion } from "../lib/trial";
import { demonDead } from "../lib/court";
import { trialSummary } from "../data/trials";
import { demonById } from "../data/courts";
import { bosses } from "../data/raid";
import { monthKey, newId, noteIdFromTitle, nowIso, todayKey } from "../lib/ids";
import { readPaidAccess, type PaidAccess } from "../lib/pay";
import { hashPin } from "../lib/pin";
import {
  applyFriendRestore,
  applyProgress,
  applyUserReply,
} from "../lib/progress";
import { telegramInitData } from "../lib/telegram";
import type {
  AppState,
  CashflowItem,
  Contact,
  Drill,
  EntityLink,
  LedgerItem,
  MentalModel,
  Note,
  JournalEntry,
  PlayerState,
  Subscription,
  Supplement,
  Workout,
  ItemId,
  PathId,
  BossId,
  Rank,
} from "../types";

const STORAGE_KEY = "personal-system-v3";
const LEGACY_V2 = "personal-system-v2";
const LEGACY_KEY = "personal-system-v1";

type StoreValue = {
  state: AppState;
  unlocked: boolean;
  saveModel: (model: Omit<MentalModel, "updatedAt">) => void;
  deleteModel: (id: string) => void;
  saveNote: (note: Omit<Note, "createdAt" | "updatedAt"> & { createdAt?: string }) => void;
  deleteNote: (id: string) => void;
  saveJournal: (entry: Omit<JournalEntry, "createdAt" | "updatedAt"> & { createdAt?: string }) => void;
  deleteJournal: (id: string) => void;
  saveContact: (contact: Omit<Contact, "updatedAt">) => void;
  deleteContact: (id: string) => void;
  saveLedger: (item: LedgerItem) => void;
  deleteLedger: (id: string) => void;
  saveCashflow: (item: CashflowItem) => void;
  deleteCashflow: (id: string) => void;
  saveSubscription: (item: Subscription) => void;
  deleteSubscription: (id: string) => void;
  capture: (raw: string) => string;
  saveDrill: (drill: Omit<Drill, "id" | "createdAt">) => void;
  saveWorkout: (workout: Omit<Workout, "id" | "createdAt">) => void;
  deleteWorkout: (id: string) => void;
  saveSupplement: (item: Omit<Supplement, "id"> & { id?: string }) => void;
  deleteSupplement: (id: string) => void;
  toggleSupplement: (id: string) => void;
  replyToSystem: (text: string) => Promise<void>;
  greetIfNeeded: () => Promise<void>;
  applyPaidAccess: (access: PaidAccess) => void;
  setPin: (pin: string) => Promise<void>;
  unlock: (pin: string) => Promise<boolean>;
  lock: () => void;
  setHideBalances: (value: boolean) => void;
  markPaywallSeen: () => void;
  acceptRebirthStory: () => void;
  acceptGuide: () => void;
  acceptAscension: (rank: Rank) => void;
  acceptBossIntro: (id: BossId) => void;
  answerConfession: (id: BossId, text: string) => string;
  answerDemonTrial: (id: string, text: string) => string;
  closeDemonTrial: (id: string) => void;
  closePrinceTrial: (id: BossId) => void;
  resetAll: () => void;
  chooseHunterPath: (id: PathId) => void;
  equipHunterItem: (id: ItemId) => void;
  startHunterBattle: (id: BossId) => void;
  startDemonFight: (id: string) => void;
  acceptDemonIntro: (id: string) => void;
  markSagaRead: (id: string) => void;
};

const StoreContext = createContext<StoreValue | null>(null);

const emptyPlayer: PlayerState = {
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
  links: [],
  completedQuests: [],
  xp: 0,
  friendship: 8,
  friendRestored: false,
  silenceStarted: false,
  lastVoiceAt: "",
  lastVoiceText: "",
  chronicle: [],
  voiceLog: [],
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
  combatEpoch: 0,
  battleHitDates: [],
  lastVictory: "",
  replyXpDate: "",
  paidOrders: [],
};

function knownId(state: AppState, id: string) {
  return (
    state.notes.some((item) => item.id === id) ||
    state.models.some((item) => item.id === id) ||
    state.contacts.some((item) => item.id === id)
  );
}

function reconcileLinks(state: AppState): EntityLink[] {
  const rebuilt: EntityLink[] = [];
  for (const note of state.notes) {
    for (const link of linksFromNote(note, state)) {
      const existing = state.player.links.find(
        (item) => item.fromId === link.fromId && item.toId === link.toId && item.kind === link.kind,
      );
      rebuilt.push(existing ?? link);
    }
  }
  return rebuilt.filter((link) => knownId(state, link.fromId) && knownId(state, link.toId));
}

function normalize(raw: Partial<AppState> | null): AppState {
  if (!raw?.models || !raw.notes || !raw.contacts || !raw.finance) return seedState;
  const next: AppState = {
    models: raw.models,
    journal: raw.journal ?? [],
    notes: raw.notes.map((note) => ({
      ...note,
      links: note.links.filter((id) =>
        raw.notes!.some((item) => item.id === id) ||
        raw.models!.some((item) => item.id === id) ||
        raw.contacts!.some((item) => item.id === id),
      ),
    })),
    contacts: raw.contacts,
    finance: raw.finance,
    body: {
      workouts: raw.body?.workouts ?? [],
      supplements: raw.body?.supplements ?? [],
      logs: raw.body?.logs ?? [],
    },
    player: { ...emptyPlayer, ...raw.player },
  };
  const xp = next.player.xp || estimateXp(next);
  return {
    ...next,
    player: {
      ...next.player,
      xp,
      links: reconcileLinks(next),
      chronicle: next.player.chronicle.length ? next.player.chronicle : seedState.player.chronicle,
      voiceLog: next.player.voiceLog.length ? next.player.voiceLog : seedState.player.voiceLog,
      lastVoiceText: next.player.lastVoiceText || seedState.player.lastVoiceText,
      hp: next.player.hp ?? 100,
      bossHits: next.player.bossHits ?? {},
      ownedItems: next.player.ownedItems ?? [],
      equipped: next.player.equipped ?? {},
      paths: next.player.paths ?? [],
      dailyKinds: next.player.dailyKinds ?? [],
      activeBattle: next.player.activeBattle ?? "",
      battleLog: next.player.battleLog ?? [],
      combatEpoch: raw.player?.combatEpoch ?? 0,
      battleHitDates: next.player.battleHitDates ?? [],
      lastVictory: next.player.lastVictory ?? "",
      replyXpDate: next.player.replyXpDate ?? "",
      paidOrders: next.player.paidOrders ?? [],
      storySeen: raw.player?.storySeen ?? false,
      guideSeen: raw.player?.guideSeen ?? false,
      decay: raw.player?.decay ?? 0,
      ascensionRank: raw.player?.ascensionRank ?? "E",
      bossIntros: raw.player?.bossIntros ?? [],
      confessions: raw.player?.confessions ?? {},
      demonTrials: raw.player?.demonTrials ?? {},
      trialSummaries: raw.player?.trialSummaries ?? {},
      demonHits: raw.player?.demonHits ?? {},
      demonIntros: raw.player?.demonIntros ?? [],
      sagaRead: raw.player?.sagaRead ?? [],
      activeDemon: raw.player?.activeDemon ?? "",
    },
  };
}

function bootState(raw: AppState) {
  const next = syncOwnedGear(applyIdlePenalty(migrateCombat(raw)));
  return {
    ...next,
    player: { ...next.player, hp: Math.min(next.player.hp, maxHp(next)) },
  };
}

function loadState(): AppState {
  try {
    const current = localStorage.getItem(STORAGE_KEY);
    if (current) return bootState(normalize(JSON.parse(current) as AppState));
    const legacyV2 = localStorage.getItem(LEGACY_V2);
    if (legacyV2) return bootState(normalize(JSON.parse(legacyV2) as AppState));
    const legacy = localStorage.getItem(LEGACY_KEY);
    if (legacy) return bootState(normalize(JSON.parse(legacy) as AppState));
    return seedState;
  } catch {
    return seedState;
  }
}

function bootAndPersist() {
  const loaded = loadState();
  persist(loaded);
  return loaded;
}

function persist(state: AppState) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function applyServerAccess(state: AppState, access: PaidAccess): AppState {
  const next: AppState = {
    ...state,
    player: {
      ...state.player,
      plan: access.pro ? "pro" : "free",
      paidOrders: access.orderIds,
      friendRestored: access.friend ? state.player.friendRestored : false,
    },
  };
  if (access.friend && !state.player.friendRestored) return applyFriendRestore(next);
  return next;
}

function linksFromNote(note: Note, state: AppState): EntityLink[] {
  const createdAt = nowIso();
  const links: EntityLink[] = [];
  for (const target of note.links) {
    if (state.models.some((model) => model.id === target)) {
      links.push({ id: newId("link"), kind: "note-model", fromId: note.id, toId: target, createdAt });
    } else if (state.contacts.some((contact) => contact.id === target)) {
      links.push({ id: newId("link"), kind: "note-person", fromId: note.id, toId: target, createdAt });
    } else if (state.notes.some((item) => item.id === target)) {
      links.push({ id: newId("link"), kind: "note-note", fromId: note.id, toId: target, createdAt });
    }
  }
  return links;
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [boot] = useState(() => bootAndPersist());
  const [state, setState] = useState<AppState>(boot);
  const [unlocked, setUnlocked] = useState(() => !boot.player.pinHash);

  useEffect(() => {
    if (!telegramInitData()) return;
    void readPaidAccess().then((access) => {
      if (!access) return;
      setState((current) => {
        const next = applyServerAccess(current, access);
        persist(next);
        return next;
      });
    });
  }, []);

  const value = useMemo<StoreValue>(() => {
    const commit = (next: AppState) => {
      persist(next);
      setState(next);
    };

    const commitEvent = (next: AppState, event: Parameters<typeof applyProgress>[1], detail: string) => {
      commit(applyProgress(next, event, detail));
    };

    return {
      state,
      unlocked,
      saveModel: (model) => {
        const exists = state.models.some((item) => item.id === model.id);
        if (!exists && !canAddModel(state)) {
          throw new Error("На бесплатном плане можно держать до 5 моделей.");
        }
        const nextModel = { ...model, updatedAt: nowIso() };
        commitEvent(
          {
            ...state,
            models: exists
              ? state.models.map((item) => (item.id === model.id ? nextModel : item))
              : [...state.models, nextModel],
          },
          "note",
          exists ? `Ты уточнил модель «${nextModel.title}».` : `Ты добавил модель «${nextModel.title}».`,
        );
      },
      deleteModel: (id) => {
        commit({
          ...state,
          models: state.models.filter((item) => item.id !== id),
          notes: state.notes.map((note) => ({
            ...note,
            links: note.links.filter((link) => link !== id),
          })),
          player: {
            ...state.player,
            links: state.player.links.filter((link) => link.fromId !== id && link.toId !== id),
            drills: state.player.drills.filter((drill) => drill.modelId !== id),
          },
        });
      },
      saveNote: (note) => {
        const current = state.notes.find((item) => item.id === note.id);
        if (!current && !canAddNote(state)) {
          throw new Error("На бесплатном плане можно держать до 12 заметок.");
        }
        const nextNote: Note = {
          ...note,
          createdAt: note.createdAt || current?.createdAt || nowIso(),
          updatedAt: nowIso(),
        };
        const notes = current
          ? state.notes.map((item) => (item.id === note.id ? nextNote : item))
          : [nextNote, ...state.notes];
        const nextState = { ...state, notes };
        const saved = {
          ...nextState,
          player: {
            ...state.player,
            links: [
              ...state.player.links.filter((link) => link.fromId !== nextNote.id),
              ...linksFromNote(nextNote, nextState),
            ],
          },
        };
        const linked = Boolean(current && nextNote.links.some((id) => !current.links.includes(id)));
        if (current && !linked) commit(saved);
        else commitEvent(saved, "note", linked ? `Заметка «${nextNote.title}» получила связь.` : `В памяти появилась глава «${nextNote.title}».`);
      },
      deleteNote: (id) => {
        commit({
          ...state,
          notes: state.notes
            .filter((item) => item.id !== id)
            .map((item) => ({
              ...item,
              links: item.links.filter((link) => link !== id),
            })),
          player: {
            ...state.player,
            links: state.player.links.filter((link) => link.fromId !== id && link.toId !== id),
          },
        });
      },
      saveJournal: (entry) => {
        const current = (state.journal ?? []).find((item) => item.id === entry.id);
        const nextEntry: JournalEntry = {
          ...entry,
          title: entry.title.trim() || "Запись без названия",
          body: entry.body.trim(),
          createdAt: entry.createdAt || current?.createdAt || nowIso(),
          updatedAt: nowIso(),
        };
        if (!nextEntry.body) return;
        const journal = current
          ? state.journal.map((item) => (item.id === entry.id ? nextEntry : item))
          : [nextEntry, ...(state.journal ?? [])];
        if (current) {
          commit({ ...state, journal });
          return;
        }
        commitEvent({ ...state, journal }, "journal", `Личная запись: ${nextEntry.title}`);
      },
      deleteJournal: (id) => {
        commit({
          ...state,
          journal: (state.journal ?? []).filter((item) => item.id !== id),
        });
      },
      saveContact: (contact) => {
        const exists = state.contacts.some((item) => item.id === contact.id);
        if (!exists && !canAddContact(state)) {
          throw new Error("На бесплатном плане можно держать до 8 контактов.");
        }
        const nextContact = { ...contact, updatedAt: nowIso() };
        const previous = state.contacts.find((item) => item.id === contact.id);
        const saved = {
          ...state,
          contacts: exists
            ? state.contacts.map((item) => (item.id === contact.id ? nextContact : item))
            : [nextContact, ...state.contacts],
        };
        const closedTail = Boolean(
          previous &&
            nextContact.lastContact === todayKey() &&
            nextContact.nextStep.trim() &&
            (previous.lastContact !== nextContact.lastContact || previous.nextStep !== nextContact.nextStep),
        );
        if (exists && !closedTail) commit(saved);
        else commitEvent(saved, "contact", closedTail ? `Хвост закрыт: ${nextContact.name}.` : `В круге появился человек: ${nextContact.name}.`);
      },
      deleteContact: (id) => {
        commit({
          ...state,
          contacts: state.contacts.filter((item) => item.id !== id),
          notes: state.notes.map((note) => ({
            ...note,
            links: note.links.filter((link) => link !== id),
          })),
          player: {
            ...state.player,
            links: state.player.links.filter((link) => link.fromId !== id && link.toId !== id),
          },
        });
      },
      saveLedger: (item) => {
        const exists = state.finance.ledger.some((row) => row.id === item.id);
        const saved = {
          ...state,
          finance: {
            ...state.finance,
            ledger: exists
              ? state.finance.ledger.map((row) => (row.id === item.id ? item : row))
              : [...state.finance.ledger, item],
          },
        };
        if (exists) commit(saved);
        else commitEvent(saved, "ledger", `Баланс пополнился записью «${item.name}».`);
      },
      deleteLedger: (id) => {
        commit({
          ...state,
          finance: {
            ...state.finance,
            ledger: state.finance.ledger.filter((row) => row.id !== id),
          },
        });
      },
      saveCashflow: (item) => {
        const exists = state.finance.cashflow.some((row) => row.id === item.id);
        const saved = {
          ...state,
          finance: {
            ...state.finance,
            cashflow: exists
              ? state.finance.cashflow.map((row) => (row.id === item.id ? item : row))
              : [...state.finance.cashflow, item],
          },
        };
        if (exists) commit(saved);
        else commitEvent(saved, "ledger", `В движении месяца появилась запись «${item.title}».`);
      },
      deleteCashflow: (id) => {
        commit({
          ...state,
          finance: {
            ...state.finance,
            cashflow: state.finance.cashflow.filter((row) => row.id !== id),
          },
        });
      },
      saveSubscription: (item) => {
        const exists = state.finance.subscriptions.some((row) => row.id === item.id);
        const saved = {
          ...state,
          finance: {
            ...state.finance,
            subscriptions: exists
              ? state.finance.subscriptions.map((row) => (row.id === item.id ? item : row))
              : [...state.finance.subscriptions, item],
          },
        };
        if (exists) commit(saved);
        else commitEvent(saved, "ledger", `Подписка «${item.name}» названа и больше не прячется.`);
      },
      deleteSubscription: (id) => {
        commit({
          ...state,
          finance: {
            ...state.finance,
            subscriptions: state.finance.subscriptions.filter((row) => row.id !== id),
          },
        });
      },
      capture: (raw) => {
        if (!canAddNote(state)) {
          throw new Error("Лимит бесплатных заметок исчерпан.");
        }
        const parsed = parseCapture(raw, state.contacts);
        const models = resolveModels(parsed.modelIds, state.models);
        const people = resolvePeople(parsed.personNames, state.contacts);
        const createdPeople: Contact[] = [];
        for (const person of people) {
          if (person.contact) continue;
          if (!canAddContact({ ...state, contacts: [...state.contacts, ...createdPeople] })) {
            throw new Error("Лимит бесплатных контактов исчерпан.");
          }
          createdPeople.push({
            id: newId("contact"),
            name: person.name,
            role: "",
            circle: "",
            phone: "",
            email: "",
            lastContact: todayKey(),
            nextStep: "",
            followUp: "",
            notes: "Создан из быстрого захвата.",
            updatedAt: nowIso(),
          });
        }
        const contacts = [...createdPeople, ...state.contacts];
        const personIds = people.map(
          (person) =>
            person.contact?.id ||
            createdPeople.find((item) => item.name === person.name)?.id ||
            "",
        ).filter(Boolean);
        const baseId = noteIdFromTitle(parsed.noteTitle);
        const note: Note = {
          id: state.notes.some((item) => item.id === baseId) ? `${baseId}-${newId("note")}` : baseId,
          title: parsed.noteTitle,
          body: parsed.noteBody,
          tags: parsed.tags,
          links: noteLinksFromCapture(
            {
              id: "",
              title: "",
              body: "",
              tags: [],
              links: [],
              createdAt: "",
              updatedAt: "",
            },
            models.map((model) => model.id),
            personIds,
          ),
          createdAt: nowIso(),
          updatedAt: nowIso(),
        };
        const cashflow =
          parsed.amount && parsed.amountKind
            ? [
                {
                  id: newId("flow"),
                  month: monthKey(),
                  kind: parsed.amountKind,
                  category: "захват",
                  title: parsed.noteTitle,
                  amount: parsed.amount,
                },
                ...state.finance.cashflow,
              ]
            : state.finance.cashflow;
        const nextState: AppState = {
          ...state,
          contacts,
          notes: [note, ...state.notes],
          finance: { ...state.finance, cashflow },
        };
        commitEvent(
          {
            ...nextState,
            player: {
              ...state.player,
              links: [...state.player.links, ...linksFromNote(note, nextState)],
            },
          },
          "capture",
          `Ты захватил мысль «${note.title}».`,
        );
        return note.id;
      },
      saveDrill: (drill) => {
        const nextDrill: Drill = { ...drill, id: newId("drill"), createdAt: nowIso() };
        commitEvent(
          {
            ...state,
            player: { ...state.player, drills: [nextDrill, ...state.player.drills] },
          },
          "drill",
          "Ты разобрал решение и записал вывод.",
        );
      },
      saveWorkout: (workout) => {
        const nextWorkout: Workout = { ...workout, id: newId("workout"), createdAt: nowIso() };
        commitEvent(
          {
            ...state,
            body: { ...state.body, workouts: [nextWorkout, ...state.body.workouts] },
          },
          "workout",
          `Тренировка: ${workout.kind}, ${workout.minutes} мин.`,
        );
      },
      deleteWorkout: (id) => {
        commit({
          ...state,
          body: { ...state.body, workouts: state.body.workouts.filter((item) => item.id !== id) },
        });
      },
      saveSupplement: (item) => {
        const exists = Boolean(item.id && state.body.supplements.some((row) => row.id === item.id));
        const nextItem: Supplement = {
          id: item.id || newId("supp"),
          name: item.name,
          dose: item.dose,
          timesPerDay: item.timesPerDay,
          purpose: item.purpose,
          active: item.active,
        };
        commit({
          ...state,
          body: {
            ...state.body,
            supplements: exists
              ? state.body.supplements.map((row) => (row.id === nextItem.id ? nextItem : row))
              : [nextItem, ...state.body.supplements],
          },
        });
      },
      deleteSupplement: (id) => {
        commit({
          ...state,
          body: {
            ...state.body,
            supplements: state.body.supplements.filter((item) => item.id !== id),
            logs: state.body.logs.filter((item) => item.supplementId !== id),
          },
        });
      },
      toggleSupplement: (id) => {
        const today = todayKey();
        const taken = state.body.logs.some((log) => log.supplementId === id && log.date === today);
        if (taken) {
          commit({
            ...state,
            body: {
              ...state.body,
              logs: state.body.logs.filter((log) => !(log.supplementId === id && log.date === today)),
            },
          });
          return;
        }
        const name = state.body.supplements.find((item) => item.id === id)?.name ?? "добавка";
        commitEvent(
          {
            ...state,
            body: {
              ...state.body,
              logs: [{ id: newId("slog"), supplementId: id, date: today }, ...state.body.logs],
            },
          },
          "supplement",
          `Отмечен приём: ${name}.`,
        );
      },
      replyToSystem: async (text) => {
        const trimmed = text.trim();
        if (!trimmed || systemIsSilent(state)) return;
        commit(applyUserReply(state, trimmed));
      },
      greetIfNeeded: async () => {
        const last = state.player.lastVoiceAt;
        const stale = !last || Date.now() - new Date(last).getTime() > 1000 * 60 * 25;
        if (!stale) return;
        commit(applyProgress(state, "enter", "Ты вернулся в штаб."));
      },
      applyPaidAccess: (access) => {
        commit(applyServerAccess(state, access));
      },
      setPin: async (pin) => {
        const pinHash = pin ? await hashPin(pin) : "";
        commit({
          ...state,
          player: { ...state.player, pinHash, hideBalances: Boolean(pin) },
        });
        setUnlocked(true);
      },
      unlock: async (pin) => {
        const pinHash = await hashPin(pin);
        const ok = pinHash === state.player.pinHash;
        if (ok) setUnlocked(true);
        return ok;
      },
      lock: () => {
        if (state.player.pinHash) setUnlocked(false);
      },
      setHideBalances: (value) => {
        commit({ ...state, player: { ...state.player, hideBalances: value } });
      },
      markPaywallSeen: () => {
        commit({ ...state, player: { ...state.player, paywallSeen: true } });
      },
      acceptRebirthStory: () => {
        if (state.player.storySeen) return;
        const storyText =
          "Ты переродился. Тебе дана возможность изменить свой мир. Изо дня в день ты должен сражаться, чтобы спасти свой мир и самого себя.";
        const alreadyTold = state.player.chronicle.some((entry) => entry.text === storyText);
        commit({
          ...state,
          player: {
            ...state.player,
            storySeen: true,
            lastVoiceText: "Ты переродился. Изо дня в день сражайся, чтобы спасти свой мир и себя.",
            chronicle: alreadyTold
              ? state.player.chronicle
              : [
                  {
                    id: newId("story"),
                    at: nowIso(),
                    text: storyText,
                    xp: 0,
                  },
                  ...state.player.chronicle,
                ].slice(0, 60),
          },
        });
      },
      acceptGuide: () => {
        if (state.player.guideSeen) return;
        commit({
          ...state,
          player: { ...state.player, guideSeen: true },
        });
      },
      acceptAscension: (rank) => {
        if (state.player.ascensionRank === rank) return;
        commit({
          ...state,
          player: {
            ...state.player,
            ascensionRank: rank,
            lastVoiceText: `Ранг ${rank}. Вознесение принято. Дальше новый враг.`,
            chronicle: [
              {
                id: newId("story"),
                at: nowIso(),
                text: `Ты вознёсся к рангу ${rank}. История сдвинулась.`,
                xp: 0,
              },
              ...state.player.chronicle,
            ].slice(0, 60),
          },
        });
      },
      acceptBossIntro: (id) => {
        const seen = state.player.bossIntros.includes(id)
          ? state
          : { ...state, player: { ...state.player, bossIntros: [...state.player.bossIntros, id] } };
        commit(startBattle(seen, id));
      },
      answerConfession: (id, text) => {
        const prompt = nextConfession(state, id);
        if (!prompt) return "Пять ответов уже приняты. Испытание закрыто.";
        const previous = confessionList(state, id).map((item) => item.answer);
        const denied = honestAnswer(text, previous);
        if (denied) return denied;
        const answer = text.trim().replace(/\s+/g, " ");
        const answers = [
          ...confessionList(state, id),
          { question: prompt.question, answer, truth: prompt.truth, at: nowIso() },
        ];
        const finished = answers.length >= 5;
        const boss = bosses.find((item) => item.id === id);
        let next: AppState = {
          ...state,
          player: {
            ...state.player,
            confessions: {
              ...state.player.confessions,
              [id]: answers,
            },
            trialSummaries: finished
              ? { ...state.player.trialSummaries, [id]: trialSummary(boss?.name ?? "князь", answers) }
              : state.player.trialSummaries,
          },
        };
        next = applyTrialHit(next, { kind: "prince", id }, finished);
        commitEvent(next, "trial", `Честный ответ в бою: ${prompt.question}`);
        return "";
      },
      answerDemonTrial: (id, text) => {
        const prompt = nextDemonQuestion(state, id);
        if (!prompt) return "Три ответа уже приняты. Испытание закрыто.";
        const previous = demonTrialList(state, id).map((item) => item.answer);
        const denied = honestAnswer(text, previous);
        if (denied) return denied;
        const answer = text.trim().replace(/\s+/g, " ");
        const answers = [
          ...demonTrialList(state, id),
          { question: prompt.question, answer, truth: prompt.truth, at: nowIso() },
        ];
        const finished = answers.length >= 3;
        const demon = demonById(id);
        let next: AppState = {
          ...state,
          player: {
            ...state.player,
            demonTrials: {
              ...state.player.demonTrials,
              [id]: answers,
            },
            trialSummaries: finished
              ? { ...state.player.trialSummaries, [id]: trialSummary(demon?.name ?? "демон", answers) }
              : state.player.trialSummaries,
          },
        };
        next = applyTrialHit(next, { kind: "demon", id }, finished);
        commitEvent(next, "trial", `Честный ответ в бою: ${prompt.question}`);
        return "";
      },
      closeDemonTrial: (id) => {
        if (!demonTrialReady(state, id) || demonDead(state, id)) return;
        const answers = demonTrialList(state, id);
        const demon = demonById(id);
        let next: AppState = {
          ...state,
          player: {
            ...state.player,
            trialSummaries: {
              ...state.player.trialSummaries,
              [id]: state.player.trialSummaries[id] || trialSummary(demon?.name ?? "демон", answers),
            },
          },
        };
        next = applyTrialHit(next, { kind: "demon", id }, true);
        commitEvent(next, "trial", `Итог боя с ${demon?.name ?? "демоном"}`);
      },
      closePrinceTrial: (id) => {
        if ((state.player.confessions?.[id]?.length ?? 0) < 5 || bossDefeated(state, id)) return;
        const answers = confessionList(state, id);
        const boss = bosses.find((item) => item.id === id);
        let next: AppState = {
          ...state,
          player: {
            ...state.player,
            trialSummaries: {
              ...state.player.trialSummaries,
              [id]: state.player.trialSummaries[id] || trialSummary(boss?.name ?? "князь", answers),
            },
          },
        };
        next = applyTrialHit(next, { kind: "prince", id }, true);
        commitEvent(next, "trial", `Итог боя с ${boss?.name ?? "князем"}`);
      },
      resetAll: () => {
        commit(seedState);
        setUnlocked(true);
      },
      chooseHunterPath: (id) => {
        const chosen = choosePath(state, id);
        if (chosen === state) return;
        commitEvent(chosen, "path", "Ты выбрал путь ранга.");
      },
      equipHunterItem: (id) => {
        commit(equipItem(state, id));
      },
      startHunterBattle: (id) => {
        commit(startBattle(state, id));
      },
      startDemonFight: (id) => {
        commit(startDemonBattle(state, id));
      },
      acceptDemonIntro: (id) => {
        const seen = state.player.demonIntros.includes(id)
          ? state
          : { ...state, player: { ...state.player, demonIntros: [...state.player.demonIntros, id] } };
        commit(startDemonBattle(seen, id));
      },
      markSagaRead: (id) => {
        if (state.player.sagaRead.includes(id)) return;
        commit({
          ...state,
          player: { ...state.player, sagaRead: [...state.player.sagaRead, id] },
        });
      },
    };
  }, [state, unlocked]);

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const value = useContext(StoreContext);
  if (!value) throw new Error("StoreProvider is missing");
  return value;
}

export function emptyModel(): Omit<MentalModel, "updatedAt"> {
  return {
    id: newId("model"),
    slug: "",
    title: "",
    essence: "",
    whenToUse: "",
    howToApply: "",
    trap: "",
    example: "",
  };
}

export function emptyContact(): Omit<Contact, "updatedAt"> {
  return {
    id: newId("contact"),
    name: "",
    role: "",
    circle: "",
    phone: "",
    email: "",
    lastContact: "",
    nextStep: "",
    followUp: "",
    notes: "",
  };
}
