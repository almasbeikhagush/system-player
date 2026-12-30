import type { AppState, Contact, MentalModel, Note } from "../types";

export type CaptureResult = {
  noteTitle: string;
  noteBody: string;
  tags: string[];
  modelIds: string[];
  personNames: string[];
  amount: number | null;
  amountKind: "income" | "expense" | null;
};

type Span = { start: number; end: number; value: string };

function knownNameAt(raw: string, start: number, contacts: Contact[]) {
  const rest = raw.slice(start).toLowerCase();
  return [...contacts]
    .sort((left, right) => right.name.length - left.name.length)
    .find((contact) => {
      const name = contact.name.trim().toLowerCase();
      if (!name || !rest.startsWith(name)) return false;
      const next = raw[start + contact.name.length];
      return !next || /[\s@#±+\-[\]]/.test(next);
    });
}

function collectPeople(raw: string, contacts: Contact[]): Span[] {
  const spans: Span[] = [];
  for (let index = 0; index < raw.length; index += 1) {
    if (raw[index] !== "@") continue;
    const quoted = raw.slice(index + 1).match(/^["«]([^"»]+)["»]/);
    if (quoted) {
      spans.push({
        start: index,
        end: index + 1 + quoted[0].length,
        value: quoted[1].trim(),
      });
      index += quoted[0].length;
      continue;
    }
    const known = knownNameAt(raw, index + 1, contacts);
    if (known) {
      spans.push({
        start: index,
        end: index + 1 + known.name.length,
        value: known.name,
      });
      index += known.name.length;
      continue;
    }
    const token = raw.slice(index + 1).match(/^[^\s@#±+\-[\]]+/);
    if (!token) continue;
    spans.push({
      start: index,
      end: index + 1 + token[0].length,
      value: token[0],
    });
    index += token[0].length;
  }
  return spans;
}

function stripSpans(raw: string, spans: Span[]) {
  let next = raw;
  for (const span of [...spans].sort((left, right) => right.start - left.start)) {
    next = `${next.slice(0, span.start)}${next.slice(span.end)}`;
  }
  return next;
}

export function parseCapture(raw: string, contacts: Contact[] = []): CaptureResult {
  const tags = [...raw.matchAll(/\[\[([^\]]+)\]\]/g)].map((match) => match[1].trim());
  const people = collectPeople(raw, contacts);
  const modelTokens = [...raw.matchAll(/#([^\s@#+[\]]+)/g)].map((match) => match[1].trim());
  const money = raw.match(/(^|[\s])([+-]|±)\s*(\d+(?:[.,]\d+)?)/);
  const amount = money ? Number(money[3].replace(",", ".")) : null;
  const amountKind =
    money?.[2] === "+" ? "income" : money ? "expense" : null;

  const cleaned = stripSpans(raw, people)
    .replace(/\[\[[^\]]+\]\]/g, "")
    .replace(/#[^\s@#+[\]]+/g, "")
    .replace(/(^|[\s])([+-]|±)\s*\d+(?:[.,]\d+)?/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  return {
    noteTitle: cleaned.slice(0, 72) || "Быстрая запись",
    noteBody: raw.trim(),
    tags: [...tags, ...modelTokens],
    modelIds: modelTokens,
    personNames: people.map((person) => person.value),
    amount,
    amountKind,
  };
}

export function resolveModels(tokens: string[], models: MentalModel[]) {
  return tokens
    .map((token) =>
      models.find(
        (model) =>
          model.slug === token ||
          model.id === token ||
          model.title.toLowerCase() === token.toLowerCase() ||
          model.title.toLowerCase().includes(token.toLowerCase()),
      ),
    )
    .filter((model): model is MentalModel => Boolean(model));
}

export function resolvePeople(names: string[], contacts: Contact[]) {
  return names.map((name) => ({
    name,
    contact: contacts.find((contact) => contact.name.toLowerCase() === name.toLowerCase()),
  }));
}

export function noteLinksFromCapture(
  note: Note,
  modelIds: string[],
  personIds: string[],
) {
  return [...new Set([...note.links, ...modelIds, ...personIds])];
}

export function canUseCapture(state: AppState) {
  return state.player.plan === "pro" || state.notes.length < 12;
}
