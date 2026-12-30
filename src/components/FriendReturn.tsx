import { useState } from "react";
import { systemIsSilent } from "../lib/game";
import { payWithStars } from "../lib/pay";
import { useStore } from "../store/Store";

export function FriendReturn() {
  const { state, applyPaidAccess } = useStore();
  const [message, setMessage] = useState("");
  const [paying, setPaying] = useState(false);

  if (!systemIsSilent(state)) return null;

  async function pay() {
    setPaying(true);
    const result = await payWithStars("friend");
    setPaying(false);
    if (!result.ok) {
      setMessage(result.reason);
      return;
    }
    applyPaidAccess(result.access);
    setMessage("Оплата подтверждена. Разговор возвращён.");
  }

  return (
    <button id="friend-return" className="friend-plaque plaque" type="button" onClick={() => void pay()} disabled={paying}>
      <p className="system-kicker">Платный доступ</p>
      <h2>Вернуть друга</h2>
      <p>
        На ранге S система перестаёт говорить. Оплата звёздами Telegram возвращает разговор.
        Пока сервер не подтвердил платёж, друг не выдаётся.
      </p>
      {message ? <p className="muted">{message}</p> : null}
    </button>
  );
}
