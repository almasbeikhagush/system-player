import { useEffect } from "react";
import { Link, NavLink, Outlet } from "react-router-dom";
import { hunterLevel, hunterRank } from "../lib/game";
import { useStore } from "../store/Store";
import { FriendReturn } from "./FriendReturn";

const links = [
  { to: "/", label: "Штаб" },
  { to: "/raid", label: "Рейд" },
  { to: "/path", label: "Путь" },
  { to: "/inventory", label: "Склад" },
  { to: "/story", label: "История" },
];

export function Layout() {
  const { state, greetIfNeeded } = useStore();

  useEffect(() => {
    greetIfNeeded();
  }, [greetIfNeeded]);

  return (
    <div className="shell enter-fade">
      <header className="topbar">
        <NavLink to="/" className="brand">
          ◈ Система
        </NavLink>
        <NavLink to="/quests" className="rank">
          {hunterRank(state)} · {hunterLevel(state)}
        </NavLink>
      </header>
      <main className="main">
        <div className="voice-slot">
          <Link to="/talk" className="voice-strip plaque">
            {state.player.lastVoiceText || "Система ждёт ход."}
          </Link>
          <FriendReturn />
        </div>
        <Outlet />
      </main>
      <nav className="mobile-nav">
        {links.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            end={link.to === "/"}
            className={({ isActive }) => (isActive ? "active" : "")}
          >
            {link.label}
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
