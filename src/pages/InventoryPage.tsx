import { gear } from "../data/raid";
import { artUrl } from "../lib/art";
import { useStore } from "../store/Store";

export function InventoryPage() {
  const { state, equipHunterItem } = useStore();

  return (
    <div className="stack">
      <header className="page-head">
        <p className="kicker">склад · добыча</p>
        <h1>Инвентарь</h1>
        <p className="lede">
          Предмет падает после победы. На карточке видно, какой баф и какой дебаф он даёт. Надень то, что уже взял.
        </p>
      </header>

      <div className="gear-grid">
        {gear.map((item) => {
          const owned = state.player.ownedItems.includes(item.id);
          const equipped = state.player.equipped[item.slot] === item.id;
          return (
            <button
              key={item.id}
              className={`gear-card plaque ${owned ? "" : "locked"}`}
              type="button"
              disabled={!owned}
              onClick={() => equipHunterItem(item.id)}
            >
              <img src={artUrl(item.image)} alt={item.name} />
              <p className="kicker">{item.slot}</p>
              <h2>{item.name}</h2>
              <p>{item.brief}</p>
              <p className="buff-line">Баф: {item.buffText}</p>
              <p className="debuff-line">Дебаф: {item.debuffText}</p>
              <p className="muted">
                {owned ? (equipped ? "Надето" : "Нажми, чтобы надеть") : "Ещё не добыто"}
              </p>
            </button>
          );
        })}
      </div>
    </div>
  );
}
