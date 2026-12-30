import { leaderboard } from "../lib/raid";
import { useStore } from "../store/Store";

export function BoardPage() {
  const { state } = useStore();
  const rows = leaderboard(state);

  return (
    <div className="stack">
      <header className="page-head">
        <p className="kicker">ассоциация · рейтинг</p>
        <h1>Таблица сильнейших</h1>
        <p className="lede">
          Это соперники Системы, не живые люди из сети. Пока ты стоишь, они поднимаются. Место держится только ходом.
        </p>
      </header>

      <table>
        <thead>
          <tr>
            <th>#</th>
            <th>Охотник</th>
            <th>Ранг</th>
            <th>Сила</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row, index) => (
            <tr key={row.name} className={row.you ? "you-row" : ""}>
              <td>{index + 1}</td>
              <td>{row.name}</td>
              <td>{row.rank}</td>
              <td>{row.power}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
