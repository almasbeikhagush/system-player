import { courtChapters, type CourtDemon } from "./courts";
import { confessions, type ConfessionPrompt } from "./confessions";
import type { BossId } from "../types";

export const DEMON_TRIAL_LENGTH = 3;
export const PRINCE_TRIAL_LENGTH = 5;

export function demonQuestions(demon: CourtDemon): ConfessionPrompt[] {
  const vice = courtChapters.find((chapter) => chapter.sinId === demon.sinId)?.vice ?? "грех";
  return [
    {
      question: `Где сегодня проявился ${demon.name}? Можно коротко: момент и что ты сделал.`,
      truth: `${demon.name} живёт именно в этом моменте. Ты его назвал. Теперь он уже не прячется за тишиной.`,
    },
    {
      question: `Что сегодня кормит ${vice.toLowerCase()} рядом с этим демоном? Хватит одной фразы.`,
      truth: `Ты назвал корм. Пока он без имени, демон сильнее. Теперь удар можно направить.`,
    },
    {
      question: `Какой маленький ход ты сделаешь сегодня против ${demon.name}?`,
      truth: `Ход назван. Система запомнит его. Этот ответ закрывает испытание демона.`,
    },
  ];
}

export function princeQuestions(id: BossId): ConfessionPrompt[] {
  return confessions[id];
}

export function trialSummary(name: string, answers: { answer: string }[]) {
  const last = answers[answers.length - 1]?.answer.trim() ?? "";
  const short = last.length > 160 ? `${last.slice(0, 157)}...` : last;
  const count = answers.length;
  const word = count === 1 ? "честный ответ" : count < 5 ? "честных ответа" : "честных ответов";
  return `Итог боя с ${name}. Ты дал ${count} ${word}. Последняя правда: ${short}. Система видит след. Можно идти дальше.`;
}
