import { bosses } from "../data/raid";
import { hunterLevel, hunterRank } from "./game";
import { bossStatus, hunterPower } from "./raid";
import type { AppState, GameEventKind } from "../types";


export function changeMarks(state: AppState) {
  const notes = state.notes.length;
  const workouts = state.body.workouts.length;
  const closed = state.contacts.filter((contact) => contact.nextStep.trim()).length;
  const drills = state.player.drills.length;
  const replies = state.player.voiceLog.filter((turn) => turn.speaker === "user" && turn.text.trim().length >= 24).length;
  const fallen = bosses.filter((boss) => bossStatus(state, boss.id).dead).length;
  const answers =
    Object.values(state.player.confessions ?? {}).reduce((sum, list) => sum + (list?.length ?? 0), 0) +
    Object.values(state.player.demonTrials ?? {}).reduce((sum, list) => sum + (list?.length ?? 0), 0);
  const marks: string[] = [];

  if (notes <= 1) {
    marks.push("Мысли ещё почти не записаны. Пока страница пуста, день остаётся прежним.");
  } else {
    marks.push(`Ты уже оставил ${notes} записей. Мысль перестала быть дымом и стала следом.`);
  }

  if (!workouts) {
    marks.push("Тело ещё не получило ни одной записанной работы. Ранг пока держится на словах.");
  } else {
    marks.push(
      workouts === 1
        ? "Тело уже знает одну работу. Это другой человек, не тот, кто только открывал штаб."
        : `Тело уже знает ${workouts} работ. Это другой человек, не тот, кто только открывал штаб.`,
    );
  }

  if (!closed) {
    marks.push("Связи ещё без следующего шага. Жизнь с людьми пока не сдвинулась.");
  } else {
    marks.push(
      closed === 1
        ? "У одного человека уже есть следующий шаг. Ты начал возвращаться, а не только помнить имена."
        : `У ${closed} людей уже есть следующий шаг. Ты начал возвращаться, а не только помнить имена.`,
    );
  }

  if (!drills) {
    marks.push("Решения ещё не разобраны. Пока вывод не записан, старый ход мышления жив.");
  } else {
    marks.push(
      drills === 1
        ? "Ты разобрал одно решение. Взгляд стал жёстче и яснее."
        : `Ты разобрал ${drills} решений. Взгляд стал жёстче и яснее.`,
    );
  }

  if (replies < 5) {
    marks.push(`Честных ответов системе пока ${replies} из нужных пяти. Голос ещё короткий.`);
  } else {
    marks.push(`Ты уже ответил системе ${replies} раз. Разговор стал частью твоей силы.`);
  }

  if (!answers) {
    marks.push("В бою ты ещё не сел и не сказал правду о себе.");
  } else {
    marks.push(`Ты дал ${answers} честных ответов в бою. Ты начал видеть себя, не только врага.`);
  }

  if (!fallen) {
    marks.push(`Ранг ${hunterRank(state)}, уровень ${hunterLevel(state)}, сила ${hunterPower(state)}. Первый князь ещё жив, но каждый ход уже меняет удар.`);
  } else {
    marks.push(`Пало врагов: ${fallen}. Сила сейчас ${hunterPower(state)}. Каждая победа оставила след в твоей жизни, не только в цифре.`);
  }

  return marks;
}

export function changeAfterMove(event: GameEventKind) {
  if (event === "capture" || event === "note") {
    return "Этот ход оставил мысль на бумаге. Вчера она могла исчезнуть. Сегодня она уже меняет твою память.";
  }
  if (event === "workout" || event === "supplement") {
    return "Тело получило работу. Жизнь сдвинулась не в меню, а в мышцах и режиме.";
  }
  if (event === "contact") {
    return "Ты вернулся к человеку. Связь стала делом, и день уже не тот, что был утром.";
  }
  if (event === "ledger") {
    return "Цифра названа. Деньги перестали быть туманом и стали частью твоего характера.";
  }
  if (event === "drill") {
    return "Решение разобрано. Ты уже не тот, кто шёл вслепую.";
  }
  if (event === "reply" || event === "confess" || event === "trial") {
    return "Ты сказал правду вслух. После такого ответа старая версия тебя держится слабее.";
  }
  if (event === "journal") {
    return "Личная запись легла в архив. Мысль больше не дым: её можно открыть и прочитать снова.";
  }
  if (event === "rank") {
    return "Ранг сдвинулся, потому что жизнь уже другая: бой закрыт, след остался.";
  }
  return "Ход принят. Каждый такой след делает твою жизнь другой, даже если это ещё не видно сразу.";
}
