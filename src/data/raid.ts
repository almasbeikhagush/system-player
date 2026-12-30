import { courtChapters } from "./courts";
import type { BossId, EquipSlot, GameEventKind, ItemId, PathId, Rank } from "../types";

export type Minion = {
  id: string;
  name: string;
  hp: number;
};

export type BattleStep = {
  title: string;
  todo: string;
  href: string;
  events: GameEventKind[];
  nextDay?: boolean;
};

export type Boss = {
  id: BossId;
  name: string;
  vice: string;
  rank: Rank;
  hp: number;
  image: string;
  brief: string;
  strike: string;
  hits: GameEventKind[];
  minions: Minion[];
  loot: ItemId;
  opening: string;
  win: string;
  steps: BattleStep[];
};

export type PathBuff = {
  id: PathId;
  name: string;
  rank: Rank;
  brief: string;
  xp: number;
  damage: number;
  hp: number;
};

export type Gear = {
  id: ItemId;
  name: string;
  slot: EquipSlot;
  image: string;
  brief: string;
  xp: number;
  damage: number;
  hp: number;
  debuffXp: number;
  debuffDamage: number;
  debuffHp: number;
  buffText: string;
  debuffText: string;
};

export type Chapter = {
  id: string;
  kicker: string;
  title: string;
  scene: string;
  href: string;
  action: string;
};

export const bosses: Boss[] = [
  {
    id: "delay",
    name: "Бельфегор",
    vice: "Лень",
    rank: "E",
    hp: 110,
    image: "boss-delay.jpg",
    brief: "Князь лени сидит на троне из несделанных дел. Пока ты ждёшь удобного часа, он копит силу.",
    strike: "Бей его захватом мысли, ответом системе и записью, которую нельзя отложить.",
    hits: ["capture", "reply", "note", "contact"],
    minions: [
      { id: "yawn", name: "Бельфас", hp: 24 },
      { id: "later", name: "Морнок", hp: 28 },
      { id: "soft-chair", name: "Сонгар", hp: 32 },
    ],
    loot: "bow",
    opening: "Ты ранга E. Перед тобой Бельфегор, князь лени. Он не спорит: он ждёт, что ты снова ничего не сделаешь.",
    win: "Бельфегор пал. Лень больше не держит тебя на троне. Врата ранга D открываются только после этого боя.",
    steps: [
      { title: "Сбей Зевоту", todo: "Захвати одну мысль в штабе. Пока мысль не записана, приспешник жив.", href: "/", events: ["capture"] },
      { title: "Сбей Морнока", todo: "Ответь системе одной честной фразой. Молчание кормит князя.", href: "/talk", events: ["reply"] },
      { title: "Сбей Сонгара", todo: "Запиши заметку. Пока мысль не стала страницей, лень держит тебя сидя.", href: "/notes", events: ["note"] },
      { title: "Сломай трон лени", todo: "Сделай ещё один захват или ответ. Без хода Бельфегор не садится ниже.", href: "/", events: ["capture", "reply"] },
      { title: "Добей Бельфегора", todo: "Закрой ещё один ход: захват, заметка или ответ. Князь падает только от следа.", href: "/", events: ["capture", "note", "reply"] },
    ],
  },
  {
    id: "tails",
    name: "Асмодей",
    vice: "Похоть",
    rank: "D",
    hp: 130,
    image: "boss-tails.jpg",
    brief: "Князь похоти тянет к чужому теплу и бросает своих. Каждый незакрытый разговор кормит его.",
    strike: "Ударь живым разговором и следующим шагом по человеку, которого ты оставил.",
    hits: ["contact"],
    minions: [
      { id: "unread", name: "Лилит Ночи", hp: 26 },
      { id: "promise", name: "Наамар", hp: 30 },
      { id: "craving", name: "Иштар Тень", hp: 34 },
    ],
    loot: "dagger",
    opening: "Ранг D пускает только к Асмодею. Он держит имена, которым ты не ответил, и обещает лёгкое тепло вместо верности.",
    win: "Асмодей пал. Ты вернулся к людям, а не к голоду. Можно расти к рангу C.",
    steps: [
      { title: "Найди брошенное имя", todo: "Открой связи и сохрани человека, которому пора написать.", href: "/crm", events: ["contact"] },
      { title: "Закрой обещание", todo: "Отметь разговор сегодня и поставь следующий шаг. Пустое обещание — его броня.", href: "/crm", events: ["contact"] },
      { title: "Сбей жажду чужого", todo: "Вернись ко второму человеку: отметь разговор и следующий шаг.", href: "/crm", events: ["contact"] },
      { title: "Сломай голод Асмодея", todo: "Закрой ещё один хвост. Князь живёт на незакрытом внимании.", href: "/crm", events: ["contact"] },
      { title: "Добей Асмодея", todo: "Сделай ещё один ход по связям. Без живого шага похоть не падает.", href: "/crm", events: ["contact"] },
    ],
  },
  {
    id: "void",
    name: "Маммон",
    vice: "Алчность",
    rank: "C",
    hp: 145,
    image: "boss-void.jpg",
    brief: "Князь алчности считает не твой капитал, а дыры. Подписка без решения — его любимая монета.",
    strike: "Бей записью в балансе, расходом и проверкой подписок.",
    hits: ["ledger"],
    minions: [
      { id: "leak", name: "Маммон Слуга", hp: 28 },
      { id: "fog-sum", name: "Плутос", hp: 32 },
      { id: "more", name: "Хрон Золота", hp: 36 },
    ],
    loot: "shield",
    opening: "Ранг C держит Маммона. Он считает не деньги, а дыры, которые ты не назвал, и шепчет, что мало всегда мало.",
    win: "Маммон пал. Дыры названы. Ранг B открывается после этого боя.",
    steps: [
      { title: "Назови сумму", todo: "Запиши актив или долг. Сумма без имени кормит Маммона.", href: "/finance", events: ["ledger"] },
      { title: "Найди утечку", todo: "Добавь подписку или расход. Князь питается безымянной тратой.", href: "/finance", events: ["ledger"] },
      { title: "Сбей «Ещё немного»", todo: "Сделай вторую запись: актив, долг, расход или подписку.", href: "/finance", events: ["ledger"] },
      { title: "Сломай счёт алчности", todo: "Назови ещё одну дыру в балансе. Пока цифра прячется, Маммон жив.", href: "/finance", events: ["ledger"] },
      { title: "Добей Маммона", todo: "Сделай ещё одну честную запись. Алчность падает только от названной правды.", href: "/finance", events: ["ledger"] },
    ],
  },
  {
    id: "fog",
    name: "Левиафан",
    vice: "Зависть",
    rank: "B",
    hp: 155,
    image: "boss-fog.jpg",
    brief: "Князь зависти прячет твои мысли в чужие жизни. Заметка без связи для него — еда.",
    strike: "Бей заметкой, связью и разбором решения, которое принадлежит тебе.",
    hits: ["note", "capture", "drill"],
    minions: [
      { id: "loose", name: "Левиа", hp: 30 },
      { id: "nameless", name: "Завир", hp: 34 },
      { id: "other-life", name: "Туманник", hp: 38 },
    ],
    loot: "staff",
    opening: "Ранг B пускает в туман Левиафана. Он сравнивает тебя с чужим светом и прячет твои решения в куче обрывков.",
    win: "Левиафан пал. Ты вернул взгляд к своей жизни. Дальше только ранг A.",
    steps: [
      { title: "Вырви обрывок", todo: "Создай заметку или захвати мысль.", href: "/notes", events: ["note", "capture"] },
      { title: "Свяжи мысль", todo: "Привяжи заметку к человеку или модели и сохрани её.", href: "/notes", events: ["note"] },
      { title: "Сбей чужую жизнь", todo: "Разбери одно решение. Зависть держится, пока вывод не записан.", href: "/drill", events: ["drill"] },
      { title: "Сломай туман сравнения", todo: "Свяжи ещё одну мысль с делом или человеком.", href: "/notes", events: ["note"] },
      { title: "Добей Левиафана", todo: "Сделай ещё один разбор или связанную запись. Зависть падает от своей правды.", href: "/drill", events: ["drill", "note"] },
    ],
  },
  {
    id: "sleep",
    name: "Вельзевул",
    vice: "Чревоугодие",
    rank: "A",
    hp: 170,
    image: "boss-sleep.jpg",
    brief: "Князь чревоугодия кормит тело лишним и оставляет его слабым. Пока тело стоит, ранг остаётся декорацией.",
    strike: "Бей тренировкой и отмеченным режимом. Слова этот бой не закрывают.",
    hits: ["workout", "supplement"],
    minions: [
      { id: "heavy", name: "Вельзевул Слуга", hp: 32 },
      { id: "skip", name: "Баал Пира", hp: 36 },
      { id: "comfort", name: "Гастрот", hp: 40 },
    ],
    loot: "armor",
    opening: "Ранг A не пускает выше, пока Вельзевул держит тело в сытости без силы. Ранг без тела здесь не считается.",
    win: "Вельзевул пал. Ты вернул телу работу. Врата ранга S открыты.",
    steps: [
      { title: "Разбуди тело", todo: "Запиши тренировку: вид, минуты и тяжесть.", href: "/body", events: ["workout"] },
      { title: "Сбей пропуск", todo: "Отметь режим или БАД, если он у тебя есть, либо запиши вторую работу тела.", href: "/body", events: ["supplement", "workout"] },
      { title: "Сбей лишний кусок", todo: "Сделай ещё одну тренировку. Комфорт без работы кормит князя.", href: "/body", events: ["workout"] },
      { title: "Сломай сытый сон", todo: "Снова отметь режим или запиши работу тела.", href: "/body", events: ["supplement", "workout"] },
      { title: "Добей Вельзевула", todo: "Закрой ещё одну тренировку. Чревоугодие падает только от тела.", href: "/body", events: ["workout"] },
    ],
  },
  {
    id: "mirror",
    name: "Люцифер",
    vice: "Гордыня",
    rank: "S",
    hp: 190,
    image: "boss-mirror.jpg",
    brief: "Князь гордыни показывает тебе красивую версию дня. Разбор решения трескает стекло.",
    strike: "Бей разбором решения и честным ответом системе.",
    hits: ["drill", "reply"],
    minions: [
      { id: "excuse", name: "Люцифер Слуга", hp: 34 },
      { id: "mask", name: "Гелил", hp: 38 },
      { id: "crown", name: "Светозар Тьмы", hp: 42 },
    ],
    loot: "sword",
    opening: "Ранг S ставит перед тобой Люцифера. Он показывает удобную версию дня и корону, которую ты ещё не заслужил.",
    win: "Люцифер пал. Зеркало треснуло. Можно идти к S+.",
    steps: [
      { title: "Сними маску", todo: "Ответь системе, что сегодня правда, а что отговорка.", href: "/talk", events: ["reply"] },
      { title: "Разбей отговорку", todo: "Разбери одно решение через инверсию или другую модель.", href: "/drill", events: ["drill"] },
      { title: "Сбей корону без боя", todo: "Сделай ещё один разбор. Гордыня держится на недосказанном.", href: "/drill", events: ["drill"] },
      { title: "Сломай зеркало", todo: "Ответь системе ещё раз, без красивой версии дня.", href: "/talk", events: ["reply"] },
      { title: "Добей Люцифера", todo: "Сделай ещё один разбор или честный ответ. Правда — единственный удар по гордыне.", href: "/drill", events: ["drill", "reply"] },
    ],
  },
  {
    id: "tomorrow",
    name: "Сатана",
    vice: "Гнев",
    rank: "S+",
    hp: 210,
    image: "boss-tomorrow.jpg",
    brief: "Князь гнева жжёт решение яростью и откладывает удар на завтра. Серия дней — единственный язык, который он слышит.",
    strike: "Бей любым настоящим ходом. Пропуск дня лечит его.",
    hits: ["capture", "drill", "workout", "contact", "ledger", "note"],
    minions: [
      { id: "maybe", name: "Сатана Слуга", hp: 36 },
      { id: "perfect", name: "Раум Гнева", hp: 40 },
      { id: "burn", name: "Ифрит", hp: 44 },
    ],
    loot: "bracers",
    opening: "Ранг S+ держит Сатану. Он не спорит. Он ждёт, что ты сорвёшь серию и снова ударишь яростью вместо хода.",
    win: "Сатана пал. Гнев больше не правит твоими днями. Остался последний враг ранга S++.",
    steps: [
      { title: "Сделай ход сегодня", todo: "Закрой любое настоящее действие: мысль, тело, связь, баланс или разбор.", href: "/", events: ["capture", "drill", "workout", "contact", "ledger", "note"] },
      { title: "Не отдай серию", todo: "Вернись завтра и снова сделай ход. Гнев живёт на слове «потом» и на вспышке.", href: "/", events: ["capture", "drill", "workout", "contact", "ledger", "note"], nextDay: true },
      { title: "Сбей вспышку", todo: "Сделай спокойный ход без ярости: любое разрешённое действие этого боя.", href: "/", events: ["capture", "drill", "workout", "contact", "ledger", "note"] },
      { title: "Сломай суд гнева", todo: "Держи серию и бей ещё одним настоящим действием.", href: "/", events: ["capture", "drill", "workout", "contact", "ledger", "note"] },
      { title: "Добей Сатану", todo: "Закрой ещё один ход. Князь гнева падает от ровной серии, не от крика.", href: "/", events: ["capture", "drill", "workout", "contact", "ledger", "note"] },
    ],
  },
  {
    id: "empty-day",
    name: "Абаддон",
    vice: "Остановка после семи грехов",
    rank: "S++",
    hp: 230,
    image: "boss-empty-day.jpg",
    brief: "После семи князей остаётся день, в который ты решил, что уже всё сделал. Он собирает эхо всех грехов.",
    strike: "Бей любым настоящим ходом и не пропускай день.",
    hits: ["capture", "drill", "workout", "contact", "ledger", "note", "reply", "supplement"],
    minions: [
      { id: "echo", name: "Абаддон Эхо", hp: 40 },
      { id: "rest", name: "Шеол", hp: 44 },
      { id: "silence", name: "Нокс", hp: 48 },
    ],
    loot: "relic",
    opening: "Ранг S++ открывает Абаддона, демона пустого дня. Семь князей пали. Остался день, в который ты решил исчезнуть после победы.",
    win: "Абаддон пал. Дальше Система смотрит, удержишь ли ты уровень.",
    steps: [
      { title: "Сбей эхо", todo: "Сделай ход в любой живой сфере: тело, память, связи, баланс или решение.", href: "/", events: ["capture", "note", "contact", "ledger", "drill"] },
      { title: "Не остановись", todo: "Закрой ход тела: тренировку или отметку режима.", href: "/body", events: ["workout", "supplement"] },
      { title: "Сбей тишину", todo: "Ответь системе или разбери решение. Победа без следа кормит пустой день.", href: "/talk", events: ["reply", "drill"] },
      { title: "Сломай право исчезнуть", todo: "Сделай ход по связи, балансу или памяти.", href: "/", events: ["contact", "ledger", "note", "capture"] },
      { title: "Добей пустой день", todo: "Разбери одно решение. Победа здесь — это удержание, не вспышка.", href: "/drill", events: ["drill"] },
    ],
  },
];

export const paths: PathBuff[] = [
  { id: "shadow-hunter", name: "Тень охотника", rank: "E", brief: "Удары по Бельфегору сильнее на 2.", xp: 0, damage: 2, hp: 0 },
  { id: "gate-blade", name: "Клинок ворот", rank: "E", brief: "Каждый ход даёт +1 опыта и +1 урона.", xp: 1, damage: 1, hp: 0 },
  { id: "pathfinder", name: "Следопыт", rank: "E", brief: "Тело держит удар: +8 здоровья.", xp: 0, damage: 1, hp: 8 },
  { id: "lich", name: "Лич", rank: "D", brief: "Заметки и разборы бьют на 2 сильнее.", xp: 1, damage: 3, hp: 0 },
  { id: "assassin", name: "Ассасин ворот", rank: "D", brief: "Ход по связям бьёт на 2 сильнее.", xp: 0, damage: 3, hp: 0 },
  { id: "wound-priest", name: "Жрец ран", rank: "D", brief: "Штраф снимает на 4 здоровья меньше.", xp: 0, damage: 1, hp: 12 },
  { id: "undead-lord", name: "Повелитель нежити", rank: "C", brief: "Пока жив приспешник, удар двойной.", xp: 1, damage: 4, hp: 0 },
  { id: "berserker", name: "Берсерк", rank: "C", brief: "Тренировка бьёт на 3 сильнее.", xp: 0, damage: 4, hp: 6 },
  { id: "alchemist", name: "Алхимик", rank: "C", brief: "Отметка режима бьёт на 2 сильнее.", xp: 1, damage: 2, hp: 8 },
  { id: "necromancer", name: "Некромант", rank: "B", brief: "После первой победы удар сильнее на 4.", xp: 2, damage: 3, hp: 0 },
  { id: "warden", name: "Страж", rank: "B", brief: "Штраф за пропуск дня мягче, запас здоровья выше.", xp: 0, damage: 2, hp: 16 },
  { id: "archmage", name: "Архимаг", rank: "B", brief: "Мышление даёт больше опыта.", xp: 3, damage: 2, hp: 0 },
  { id: "shadow-monarch", name: "Монарх теней", rank: "A", brief: "Все удары по боссам сильнее.", xp: 2, damage: 5, hp: 4 },
  { id: "discipline-paladin", name: "Паладин дисциплины", rank: "A", brief: "Штраф мягче, серия держит здоровье.", xp: 1, damage: 3, hp: 10 },
  { id: "summoner", name: "Призыватель", rank: "A", brief: "Каждый удар сильнее на 4.", xp: 1, damage: 4, hp: 0 },
  { id: "monarch", name: "Монарх", rank: "S", brief: "Ранг давит. Опыт и урон растут вместе.", xp: 3, damage: 5, hp: 6 },
  { id: "debt-eater", name: "Пожиратель долгов", rank: "S", brief: "Запись баланса бьёт на 2 сильнее.", xp: 2, damage: 5, hp: 0 },
  { id: "bond-keeper", name: "Хранитель связей", rank: "S", brief: "Ход по людям бьёт на 2 сильнее.", xp: 2, damage: 4, hp: 8 },
  { id: "gate-lord", name: "Владыка врат", rank: "S+", brief: "Все удары сильнее на 6.", xp: 3, damage: 6, hp: 6 },
  { id: "chronicler", name: "Летописец", rank: "S+", brief: "Каждая запись даёт больше опыта.", xp: 4, damage: 3, hp: 0 },
  { id: "shadow-treasurer", name: "Казначей теней", rank: "S+", brief: "Баланс бьёт на 2 сильнее.", xp: 3, damage: 5, hp: 4 },
  { id: "absolute", name: "Абсолют", rank: "S++", brief: "Потолок пути. Урон, опыт и здоровье вместе.", xp: 4, damage: 7, hp: 10 },
  { id: "judge", name: "Судья", rank: "S++", brief: "Разбор решения бьёт на 2 сильнее.", xp: 3, damage: 7, hp: 4 },
  { id: "nameless-shadow", name: "Тень без имени", rank: "S++", brief: "Тихий путь. Удар почти не прощает слабость.", xp: 2, damage: 8, hp: 0 },
];

export const gear: Gear[] = [
  { id: "sword", name: "Клинок первого удара", slot: "weapon", image: "item-sword.jpg", brief: "Режет гордыню и добавляет урон.", xp: 0, damage: 3, hp: 0, debuffXp: 0, debuffDamage: 0, debuffHp: 2, buffText: "+3 к урону", debuffText: "−2 к запасу здоровья: клинок требует крови внимания" },
  { id: "bow", name: "Лук серии", slot: "weapon", image: "item-bow.jpg", brief: "Дальний удар по лени Бельфегора. Опыт чуть выше.", xp: 1, damage: 2, hp: 0, debuffXp: 0, debuffDamage: 0, debuffHp: 0, buffText: "+2 к урону, +1 к опыту", debuffText: "Дебафа нет" },
  { id: "staff", name: "Посох инверсии", slot: "weapon", image: "item-staff.jpg", brief: "Разборы решений бьют сильнее зависти.", xp: 1, damage: 3, hp: 0, debuffXp: 0, debuffDamage: 0, debuffHp: 1, buffText: "+3 к урону, +1 к опыту", debuffText: "−1 к здоровью: посох сушит тело ради ясности" },
  { id: "dagger", name: "Кинжал хвоста", slot: "weapon", image: "item-dagger.jpg", brief: "Короткий удар по похоти Асмодея.", xp: 0, damage: 2, hp: 0, debuffXp: 1, debuffDamage: 0, debuffHp: 0, buffText: "+2 к урону", debuffText: "−1 к опыту: короткий удар учит меньше длинного пути" },
  { id: "armor", name: "Доспех дисциплины", slot: "armor", image: "item-armor.jpg", brief: "Держит здоровье после штрафа.", xp: 0, damage: 1, hp: 12, debuffXp: 0, debuffDamage: 1, debuffHp: 0, buffText: "+12 к здоровью, +1 к урону", debuffText: "−1 к урону: тяжёлый доспех замедляет руку" },
  { id: "shield", name: "Щит запаса", slot: "armor", image: "item-shield.jpg", brief: "Закрывает дыру в балансе и здоровье.", xp: 0, damage: 1, hp: 10, debuffXp: 0, debuffDamage: 0, debuffHp: 0, buffText: "+10 к здоровью, +1 к урону", debuffText: "Дебафа нет" },
  { id: "bracers", name: "Наручи серии", slot: "bracers", image: "item-bracers.jpg", brief: "Серия дней бьёт увереннее.", xp: 1, damage: 2, hp: 4, debuffXp: 0, debuffDamage: 0, debuffHp: 0, buffText: "+2 к урону, +4 к здоровью, +1 к опыту", debuffText: "Дебафа нет" },
  { id: "relic", name: "Корона тени", slot: "relic", image: "item-relic.jpg", brief: "Реликвия монарха. Урон и опыт.", xp: 2, damage: 3, hp: 6, debuffXp: 0, debuffDamage: 0, debuffHp: 0, buffText: "+3 к урону, +6 к здоровью, +2 к опыту", debuffText: "Дебафа нет" },
  ...courtChapters.map((chapter, index) => {
    const slots: EquipSlot[] = ["weapon", "armor", "bracers", "relic"];
    const slot = slots[index % slots.length];
    const images = {
      weapon: "item-sword.jpg",
      armor: "item-armor.jpg",
      bracers: "item-bracers.jpg",
      relic: "item-relic.jpg",
    };
    const heavy = chapter.number >= 4;
    return {
      id: `${chapter.sinId}-chapter-${chapter.number}`,
      name: `Печать: ${chapter.title}`,
      slot,
      image: images[slot],
      brief: `Награда за главу ${chapter.number} двора ${chapter.vice}.`,
      xp: 1,
      damage: heavy ? 2 : 1,
      hp: slot === "armor" ? 6 : 2,
      debuffXp: 0,
      debuffDamage: heavy ? 0 : 0,
      debuffHp: heavy ? 1 : 0,
      buffText: `+${heavy ? 2 : 1} к урону, +1 к опыту, +${slot === "armor" ? 6 : 2} к здоровью`,
      debuffText: heavy ? "−1 к здоровью: печать тяжёлой главы давит на тело" : "Дебафа нет",
    };
  }),
];

export const chapters: Chapter[] = [
  {
    id: "gate-weakness",
    kicker: "схватка",
    title: "Врата слабости: первый удар",
    scene: "Ты ещё не охотник. Бельфегор уже стоит у стены и ждёт, что ты снова откроешь штаб без хода. Первый удар — не речь, а запись.",
    href: "/",
    action: "Захвати мысль или ответь системе",
  },
  {
    id: "salt-habit",
    kicker: "рейд",
    title: "Соляная шахта привычки",
    scene: "Под привычкой лежит тело. Пока Вельзевул держит сытый сон, ранг остаётся бумагой. Спустись и сделай работу, которую нельзя сыграть словами.",
    href: "/body",
    action: "Запиши тренировку или режим",
  },
  {
    id: "closed-floor",
    kicker: "скрытность",
    title: "Закрытый этаж решений",
    scene: "На закрытом этаже сидит Люцифер. Он показывает удобную версию дня. Разбор решения трескает стекло гордыни.",
    href: "/drill",
    action: "Разбери одно решение",
  },
  {
    id: "red-crack",
    kicker: "погоня",
    title: "Красная трещина серии",
    scene: "Сатана не спорит. Он просто ждёт, что ты сорвёшь серию и ударишь гневом вместо хода. Три дня подряд — уже погоня, не настроение.",
    href: "/raid",
    action: "Держи серию и бей пороки",
  },
];

export const rivals = [
  { name: "Рейвен Соль", rank: "A" as Rank, power: 280 },
  { name: "Марк Закрытый Этаж", rank: "B" as Rank, power: 210 },
  { name: "Ира Лицензия", rank: "B" as Rank, power: 188 },
  { name: "Волк Кёнчхон", rank: "C" as Rank, power: 146 },
  { name: "Ника Причал", rank: "C" as Rank, power: 120 },
  { name: "Седой Сборщик", rank: "D" as Rank, power: 86 },
  { name: "Тихий Новичок", rank: "E" as Rank, power: 34 },
];

export function pathsForRank(rank: Rank) {
  return paths.filter((path) => path.rank === rank);
}

export function gearById(id: ItemId) {
  return gear.find((item) => item.id === id);
}

export function pathById(id: PathId) {
  return paths.find((item) => item.id === id);
}
