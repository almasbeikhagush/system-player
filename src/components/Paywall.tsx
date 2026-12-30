import { useState } from "react";
import { payWithStars } from "../lib/pay";
import { useStore } from "../store/Store";

export function Paywall({ onClose }: { onClose: () => void }) {
  const { markPaywallSeen, applyPaidAccess } = useStore();
  const [message, setMessage] = useState("");

  return (
    <div className="gate">
      <div className="system-window plaque">
        <p className="system-kicker">Первый связный ход</p>
        <h1>Система увидела связь</h1>
        <p className="lede">
          Free оставляет захват и базовые модели. Pro открывает полный граф и
          снимает лимиты. Оплата идёт звёздами Telegram и засчитывается только после подтверждения сервера.
        </p>
        <button
          className="btn btn-solid"
          type="button"
          onClick={() => {
            markPaywallSeen();
            onClose();
          }}
        >
          Продолжить на Free
        </button>
        <button
          className="btn"
          type="button"
          onClick={async () => {
            const result = await payWithStars("pro");
            if (!result.ok) {
              setMessage(result.reason);
              return;
            }
            applyPaidAccess(result.access);
            markPaywallSeen();
            onClose();
          }}
        >
          Купить Pro
        </button>
        {message ? <p className="muted">{message}</p> : null}
      </div>
    </div>
  );
}
