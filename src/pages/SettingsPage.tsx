import { useEffect, useState } from "react";
import { payWithStars, readPayStatus, type PayStatus } from "../lib/pay";
import { isTelegramMiniApp } from "../lib/telegram";
import { useStore } from "../store/Store";

export function SettingsPage() {
  const { state, setPin, lock, resetAll, setHideBalances, applyPaidAccess } = useStore();
  const [pin, setPinValue] = useState("");
  const [message, setMessage] = useState("");
  const [pay, setPay] = useState<PayStatus>({
    connected: false,
    reason: "Проверяю оплату.",
    prices: { pro: 150, friend: 99 },
  });

  useEffect(() => {
    void readPayStatus().then(setPay);
  }, []);

  return (
    <div className="stack">
      <header className="page-head">
        <h1>Доступ и данные</h1>
        <p className="lede">
          Записи живут на этом устройстве. Telegram передаёт только имя запуска, не содержимое
          штаба.
        </p>
      </header>

      <section className="frame stack" onClick={() => document.getElementById("pin-input")?.focus()}>
        <h2>PIN</h2>
        <input
          id="pin-input"
          value={pin}
          onChange={(event) => setPinValue(event.target.value)}
          placeholder="Новый PIN"
          type="password"
        />
        <div className="actions">
          <button
            className="btn btn-solid"
            type="button"
            onClick={async () => {
              await setPin(pin);
              setPinValue("");
              setMessage(pin ? "PIN включён." : "PIN снят.");
            }}
          >
            Сохранить PIN
          </button>
          <button className="btn" type="button" onClick={lock}>
            Закрыть штаб
          </button>
        </div>
        <label className="row">
          <input
            type="checkbox"
            checked={state.player.hideBalances}
            onChange={(event) => setHideBalances(event.target.checked)}
          />
          Скрывать суммы на штабе
        </label>
      </section>

      <section className="frame stack">
        <h2>Штаб</h2>
        <button className="btn btn-danger" type="button" onClick={resetAll}>
          Вернуть исходное
        </button>
      </section>

      <section className="frame stack">
        <h2>Оплата звёздами</h2>
        <p className="muted">{pay.reason}</p>
        <p className="muted">
          Сейчас план: {state.player.plan === "pro" ? "Pro" : "Free"}. Pro стоит {pay.prices.pro} звёзд.
          Возврат друга стоит {pay.prices.friend} звёзд. Пока сервер не подтвердил платёж, доступ не выдаётся.
        </p>
        <p className="muted">
          Среда: {isTelegramMiniApp() ? "мини-приложение Telegram" : "браузер для проверки"}.
        </p>
        <button
          className="btn btn-solid"
          type="button"
          onClick={async () => {
            const result = await payWithStars("pro");
            if (!result.ok) {
              setMessage(result.reason);
              return;
            }
            applyPaidAccess(result.access);
            setMessage("Оплата подтверждена. Pro открыт.");
          }}
        >
          Купить Pro
        </button>
      </section>
      {message ? <p>{message}</p> : null}
    </div>
  );
}
