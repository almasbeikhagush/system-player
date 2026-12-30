import { Link } from "react-router-dom";
import { canOpenGraph } from "../lib/entitlements";
import { entityHref } from "../lib/storyHref";
import { useStore } from "../store/Store";

export function GraphPage() {
  const { state } = useStore();
  const visible = canOpenGraph(state) ? state.player.links : state.player.links.slice(0, 6);

  function label(id: string) {
    return (
      state.notes.find((item) => item.id === id)?.title ||
      state.models.find((item) => item.id === id)?.title ||
      state.contacts.find((item) => item.id === id)?.name ||
      id
    );
  }

  return (
    <div className="stack">
      <header className="page-head">
        <h1>Граф памяти</h1>
        <p className="lede">
          Узел появляется только после связи. Туман войны снимается действием, не просмотром.
        </p>
      </header>
      {visible.length ? (
        visible.map((link) => (
          <Link
            key={link.id}
            to={entityHref(link.fromId, state.notes, state.models, state.contacts)}
            className="frame plaque"
          >
            {label(link.fromId)} — {label(link.toId)}
          </Link>
        ))
      ) : (
        <Link to="/notes" className="frame plaque">
          Связей пока нет. Захватите мысль с #моделью или @человеком.
        </Link>
      )}
      {!canOpenGraph(state) ? (
        <Link to="/settings" className="frame plaque">
          На бесплатном плане видны первые 6 связей. Полный граф входит в Pro.
        </Link>
      ) : null}
    </div>
  );
}
