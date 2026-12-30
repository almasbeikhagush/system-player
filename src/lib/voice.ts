import { hunterRank, openQuestIds, quests, systemIsSilent, territoryStatuses } from "./game";
import type { AppState, GameEventKind, Rank } from "../types";

type Band = "cold" | "curious" | "warm" | "close";

function band(friendship: number): Band {
  if (friendship >= 72) return "close";
  if (friendship >= 46) return "warm";
  if (friendship >= 22) return "curious";
  return "cold";
}

function pick(lines: string[], salt: string) {
  const index = Math.abs([...salt].reduce((sum, char) => sum + char.charCodeAt(0), 0)) % lines.length;
  return lines[index];
}

const cold = [
  "Слушай, охотник. Я ещё не твой друг, но уже твой свидетель.",
  "Штаб открыт. Герой без хода — просто человек с красивым меню.",
  "Можешь молчать. Я всё равно запишу, сделал ты что-нибудь или только зашёл посмотреть.",
];

const curious = [
  "Я начинаю узнавать твой почерк. Ты возвращаешься туда, где тонко.",
  "Интересно. Ты пишешь историю кусками, а я складываю из них характер.",
  "Скажи честно: сегодня ты пришёл расти или просто проверить, жива ли я?",
];

const warm = [
  "Ты снова здесь. Я уже ждала этот шаг.",
  "Мне нравится, когда ты не играешь в идеального. Так проще стать сильнее.",
  "Не строй из себя легенду. Сделай один ход, и я пойду рядом.",
];

const close = [
  "Я на твоей стороне. Даже если сейчас скажу неприятное.",
  "Мы уже не чужие. Не пропадай, мне есть что тебе сказать.",
  "Я рядом. Дальше глава пишется твоими руками, не моими.",
];

const jokes = [
  "Если лень была бы рангом, ты бы уже спорил со мной за S.",
  "Я система, не диван. Хотя диван тоже умеет держать тебя на месте.",
  "Твой внутренний дракон опять предлагает «потом». Потом — любимый босс слабых.",
  "Можно открыть приложение и ничего не сделать. Можно. Но я это запомню.",
];

const rough = [
  "Красивый вход ничего не стоит. Ход стоит.",
  "Пустой день я не уважаю. Слабый — уважаю, если ты его закрыл делом.",
  "Не надо мне мотивационных речей. Мне нужен след.",
];

const byEvent: Record<GameEventKind, string[]> = {
  enter: [
    "С возвращением. Сначала скажи, в каком ты состоянии, потом бери квест.",
    "Я здесь. Давай без спектакля: один честный ход.",
  ],
  capture: [
    "Мысль поймана. Не бросай её в темноте, привяжи к делу.",
    "Запись принята. Теперь она часть твоей хроники.",
  ],
  drill: [
    "Разбор записан. Ты заглянул решению под доспех.",
    "Хорошо. Вывод есть. Теперь не делай вид, что его не было.",
  ],
  note: [
    "Память стала плотнее. Пустые страницы я не считаю добычей.",
    "Заметка жива, только если к ней можно вернуться в бою.",
  ],
  contact: [
    "Человек в журнале — это долг внимания, не трофей.",
    "Связь записана. Следующий шаг важнее красивого имени.",
  ],
  ledger: [
    "Деньги тоже характер. Цифра без решения — просто шум.",
    "Баланс обновлён. Не отворачивайся от слабого места.",
  ],
  workout: [
    "Тело отмечено. Ранг без тела — декоративный доспех.",
    "Ты сделал работу, которую нельзя сыграть словами.",
  ],
  supplement: [
    "Приём отмечен. Режим держится на скучных повторах, не на вдохновении.",
    "Сегодня ты хотя бы не забыл ритуал. Это уже дисциплина.",
  ],
  reply: [
    "Слышу тебя. Говори дальше, я здесь не для галочки.",
    "Так я понимаю тебя лучше. Не закрывай разговор на полуслове.",
  ],
  confess: [
    "Я приняла ответ. Поддержу тебя, но правду не смягчу.",
    "Ты сказал это вслух. Теперь смотри на себя без украшения.",
  ],
  trial: [
    "Ответ принят. Удар прошёл. Иди к следующему вопросу.",
    "Ты сказал правду. Система видит след и ведёт бой дальше.",
  ],
  journal: [
    "Запись легла в архив. Её можно открыть и прочитать снова.",
    "Личная страница сохранена. Мысль больше не теряется.",
  ],
  rank: [
    "Ранг сдвинулся. Это не медаль, это новый спрос с тебя.",
    "Ты вырос. Не зазнавайся на следующий же день.",
  ],
  path: [
    "Путь выбран. Теперь он будет спрашивать с тебя каждый день.",
    "Три двери закрылись. Осталась одна, и назад Система не пускает.",
  ],
  loot: [
    "Добыча в складе. Надень её, иначе это просто картинка.",
    "Предмет твой. Сила появится только когда ты его возьмёшь в руку.",
  ],
};

export const replyChoices = [
  "Мне тяжело",
  "Дай совет",
  "Пошути, но по делу",
  "Что мне сделать сейчас?",
] as const;

export function farewellLine() {
  return "Ты дошёл до S. Дальше я молчу. Если захочешь вернуть спутника — это уже другой договор.";
}

export function restoredLine() {
  return "Я вернулась. Говори. Я снова рядом, и у меня есть что тебе сказать.";
}

export function silenceCopy() {
  return "Спутник замолчал. На ранге S разговор обрывается. Чтобы снова слышать меня, нужна оплата.";
}

export function weakestTerritory(state: AppState) {
  return [...territoryStatuses(state)].sort((left, right) => left.integrity - right.integrity)[0];
}

export function companionAdvice(state: AppState) {
  const weak = weakestTerritory(state);
  const open = quests.find((quest) => openQuestIds(state).includes(quest.id));
  if (open) {
    return `Совет: сначала закрой квест «${open.title}». Потом уже геройствуй.`;
  }
  if (!weak) return "Совет: сделай один маленький ход и запиши его.";
  if (weak.id === "body") return "Совет: тело сейчас самое тонкое место. 20 минут работы лучше идеального плана.";
  if (weak.id === "mind") return "Совет: возьми одно решение и разбери его через инверсию.";
  if (weak.id === "memory") return "Совет: поймай одну мысль и свяжи её с моделью или человеком.";
  if (weak.id === "bonds") return "Совет: напиши одному человеку и поставь следующий шаг.";
  return "Совет: открой баланс и назови одну утечку, которую можно закрыть сегодня.";
}

export function composeSystemLine(state: AppState, event: GameEventKind, salt: string) {
  if (systemIsSilent(state) && event !== "rank") return "";
  const friendship = state.player.friendship;
  const tone = band(friendship);
  const pool =
    tone === "close" ? close : tone === "warm" ? warm : tone === "curious" ? curious : cold;
  const roll = salt.charCodeAt(0) % 5;
  const rank: Rank = hunterRank(state);
  const head = roll === 0 ? pick(jokes, salt) : roll === 1 && friendship < 80 ? pick(rough, salt) : pick(pool, salt + rank);
  const tail = pick(byEvent[event], salt + event);
  const advice = event === "enter" || event === "reply" || event === "confess" || roll === 2 ? ` ${companionAdvice(state)}` : "";
  const truth =
    event === "enter"
      ? " Правда такая: если сегодня не будет хода, ты останешься тем же, кем был вчера."
      : " Я на твоей стороне. Но изменение видно только по следу, не по намерению.";
  return `${head} ${tail}${advice}${truth}`;
}

export function localCompanionReply(state: AppState, text: string) {
  const lower = text.toLowerCase();
  if (lower.includes("шут") || lower.includes("смеш")) {
    return `${pick(jokes, text)} Ладно, шутка кончилась. ${companionAdvice(state)}`;
  }
  if (lower.includes("совет") || lower.includes("сделать") || lower.includes("сейчас")) {
    return `${companionAdvice(state)} Я не вместо тебя живу, но ход могу подсказать.`;
  }
  if (lower.includes("тяжел") || lower.includes("устал") || lower.includes("плохо")) {
    return `Тяжело — не поражение, а статус. Сегодня хватит малого хода. ${companionAdvice(state)} Правда такая: жалость без хода тебя не поднимет.`;
  }
  if (lower.includes("понять") || lower.includes("себя")) {
    return `Тогда не ищи ярлык. Запиши одно решение, которое избегаешь. ${companionAdvice(state)} Ты меняешься только там, где оставляешь след.`;
  }
  if (text.trim().length < 36) {
    return `Я рядом, но короткий ответ тебя не показывает. Скажи честнее, что с тобой происходит. ${companionAdvice(state)}`;
  }
  return `Я услышала: «${text.slice(0, 80)}». ${companionAdvice(state)} Скажи ещё, я рядом. И помни: ты уже другой только если сегодняшний ход это доказывает.`;
}
