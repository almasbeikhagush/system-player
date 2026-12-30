import { useState } from "react";
import { useStore } from "../store/Store";

export function PinGate() {
  const { unlock } = useStore();
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");

  return (
    <div className="gate">
      <form
        className="system-window"
        onSubmit={async (event) => {
          event.preventDefault();
          const ok = await unlock(pin);
          setError(ok ? "" : "PIN не подошёл.");
        }}
      >
        <p className="system-kicker">Защита</p>
        <h1>Штаб закрыт</h1>
        <p className="lede">Суммы и записи скрыты, пока не введён PIN.</p>
        <input
          value={pin}
          onChange={(event) => setPin(event.target.value)}
          inputMode="numeric"
          placeholder="PIN"
          type="password"
        />
        <button className="btn btn-solid" type="submit">
          Открыть
        </button>
        {error ? <p>{error}</p> : null}
      </form>
    </div>
  );
}
