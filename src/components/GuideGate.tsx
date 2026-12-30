import { GuideBook } from "./GuideBook";
import { useStore } from "../store/Store";

export function GuideGate() {
  const { acceptGuide } = useStore();

  return (
    <div className="gate enter-fade">
      <section className="system-window guide-window">
        <p className="system-kicker">Система</p>
        <h1>Как здесь жить</h1>
        <p className="lede">
          Коротко: что делать каждый день, как бить врага и почему простой делает тебя слабее.
        </p>
        <GuideBook />
        <button className="btn btn-solid" type="button" onClick={acceptGuide}>
          Понял, войти в кабинет
        </button>
      </section>
    </div>
  );
}
