import { CinematicStory } from "./CinematicStory";
import { useStore } from "../store/Store";

const chapters = [
  "Тьма сомкнулась. Старый мир не выдержал отсрочек, пустых обещаний и дней, отданных слабости.",
  "Ты закрыл глаза в прежней жизни и открыл их уже здесь. Это не сон. Это второе рождение.",
  "Система не дарит спасение. Она даёт возможность изменить свой мир: свой день, своё тело, свою судьбу.",
  "Изо дня в день ты должен сражаться. Пороки не уходят сами. Остановка кормит врага. Ход возвращает силу.",
  "Если выстоишь, спасёшь свой мир и самого себя. Врата открыты. Дальше идёт только тот, кто делает ход.",
];

export function RebirthStory() {
  const { acceptRebirthStory } = useStore();

  return (
    <CinematicStory
      kicker="Система"
      title="Ты переродился"
      image="hero-gate.jpg"
      alt="Охотник у врат нового мира"
      lines={chapters}
      actionLabel="Войти в свой мир"
      onDone={acceptRebirthStory}
    />
  );
}
