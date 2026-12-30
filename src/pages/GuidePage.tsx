import { Link } from "react-router-dom";
import { GuideBook } from "../components/GuideBook";

export function GuidePage() {
  return (
    <div className="stack enter-fade">
      <header className="page-head">
        <p className="kicker">руководство</p>
        <h1>Как работает Система</h1>
        <p className="lede">Это правила кабинета, боя и просрочки. Их можно открыть снова в любой день.</p>
      </header>
      <GuideBook />
      <Link to="/" className="btn btn-solid">
        Вернуться в кабинет
      </Link>
    </div>
  );
}
