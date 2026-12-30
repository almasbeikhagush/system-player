import { Link } from "react-router-dom";
import { artUrl } from "../lib/art";
import {
  hunterLevel,
  hunterRank,
  idleDecay,
  quests,
  questProgress,
  rankProgress,
  territoryStatuses,
} from "../lib/game";
import {
  bossStatus,
  currentEnemy,
  hunterPower,
  maxHp,
  pendingPathChoices,
} from "../lib/raid";
import { changeMarks } from "../lib/change";
import { currentCourtDemon, demonDamage, sagaProgress } from "../lib/court";
import { currentBodyChapter } from "../data/bodyChapters";
import { storyHref } from "../lib/storyHref";
import { telegramUserName } from "../lib/telegram";
import { useStore } from "../store/Store";

export function HomePage() {
  const { state } = useStore();
  const territories = territoryStatuses(state);
  const openQuests = quests.filter((quest) => !questProgress(state, quest.id));
  const name = telegramUserName();
  const progress = rankProgress(state);
  const offer = pendingPathChoices(state);
  const enemy = currentEnemy(state);
  const featured = bossStatus(state, enemy.id);
  const decay = idleDecay(state);
  const hpMax = maxHp(state);
  const marks = changeMarks(state);
  const demon = currentCourtDemon(state);
  const demonLeft = demon ? Math.max(0, demon.hp - demonDamage(state, demon.id)) : 0;
  const saga = sagaProgress(state);
  const bodyChapter = currentBodyChapter(state);
  const journal = state.journal ?? [];

  return (
    <div className="salon enter-fade">
      <section className="cabinet-hero">
        <div className="cabinet-hero-copy">
          <p className="kicker">кабинет охотника</p>
          <h1>{name ? `${name}` : "Охотник"}</h1>
          <p className="lede">
            Ранг {hunterRank(state)} · уровень {hunterLevel(state)} · сила {hunterPower(state)}
          </p>
        </div>
        <img className="cabinet-portrait" src={artUrl("hero-gate.jpg")} alt="Охотник у врат" />
        <div className="cabinet-meters">
          <div>
            <div className="cabinet-meter-head">
              <span>Здоровье</span>
              <strong>
                {state.player.hp}/{hpMax}
              </strong>
            </div>
            <div className="meter">
              <span style={{ width: `${Math.round((state.player.hp / Math.max(1, hpMax)) * 100)}%` }} />
            </div>
          </div>
          <div>
            <div className="cabinet-meter-head">
              <span>Опыт до ранга {progress.next ?? hunterRank(state)}</span>
              <strong>{state.player.xp}</strong>
            </div>
            <div className="meter">
              <span style={{ width: `${Math.round(progress.ratio * 100)}%` }} />
            </div>
          </div>
          <div>
            <div className="cabinet-meter-head">
              <span>Враг · {demon ? demon.name : enemy.name}</span>
              <strong>
                {demon ? `${demonLeft}/${demon.hp}` : `${featured.left}/${featured.total}`}
              </strong>
            </div>
            <div className="meter danger-meter">
              <span
                style={{
                  width: `${Math.round(
                    (demon ? demonLeft / Math.max(1, demon.hp) : featured.ratio) * 100,
                  )}%`,
                }}
              />
            </div>
          </div>
        </div>
        <div className="chip-row">
          <span>серия {state.player.streak || 0} дн.</span>
          <span>простои {state.player.penalties}</span>
          <span>ослабление {decay}</span>
        </div>
      </section>

      {decay > 0 ? (
        <section className="frame stack danger-card">
          <p className="kicker">ослабление</p>
          <h2>Пропущенные дни сняли силу</h2>
          <p>
            Показатели территорий, тела и удара сейчас ниже на {decay}. Сделай сегодняшний ход, и сила начнёт
            возвращаться.
          </p>
        </section>
      ) : null}

      {offer.length ? (
        <Link to="/path" className="scene-card plaque">
          <p className="kicker">сначала путь</p>
          <h2>Выбери один из трёх путей</h2>
          <p>Пока путь не выбран, бой закрыт.</p>
        </Link>
      ) : (
        <section className="frame stack today-card">
          <p className="kicker">сегодняшний шаг</p>
          <h2>
            {featured.dead
              ? "Враг этого ранга пал"
              : demon
                ? `Демон главы ${demon.chapter}: ${demon.name}`
                : `Босс греха: ${enemy.name}`}
          </h2>
          <p>
            {featured.dead
              ? featured.boss.win
              : demon
                ? "Сначала демоны. Открой бой, ответь коротко, Система подведёт итог."
                : "Демоны двора пали. Теперь бой с боссом греха. После него глава ранга закроется."}
          </p>
          <div className="hero-actions">
            {featured.dead ? (
              <Link to="/raid" className="btn btn-solid">
                Открыть рейд
              </Link>
            ) : demon ? (
              <Link to={`/demon/${demon.id}`} className="btn btn-solid">
                {state.player.demonIntros.includes(demon.id) ? "Продолжить испытание" : "Открыть историю демона"}
              </Link>
            ) : (
              <Link to={`/battle/${enemy.id}`} className="btn btn-solid">
                {state.player.bossIntros.includes(enemy.id) ? "Продолжить бой с боссом греха" : "Открыть бой с боссом греха"}
              </Link>
            )}
          </div>
        </section>
      )}

      <Link to="/story" className="frame plaque">
        <p className="kicker">история</p>
        <h2>Роман открывается твоим путём</h2>
        <p>
          Глав закрыто делом: {saga.chaptersDone} из {saga.chaptersTotal}. Страниц открыто: {saga.unlocked}. Читай дальше,
          когда оставишь новый след.
        </p>
      </Link>

      {state.player.lastVictory ? (
        <Link to="/inventory" className="scene-card plaque">
          <p className="kicker">добыча</p>
          <h2>Победа уже на складе</h2>
          <p>Надень предмет, иначе он не усиливает удар.</p>
        </Link>
      ) : null}

      <section className="frame stack">
        <p className="kicker">как ты меняешься</p>
        <h2>След уже другой</h2>
        {marks.slice(0, 4).map((mark) => (
          <p key={mark}>{mark}</p>
        ))}
      </section>

      <Link to="/journal" className="frame plaque">
        <p className="kicker">личные записи</p>
        <h2>Открыть свои записи</h2>
        <p>
          {journal.length
            ? `В архиве ${journal.length} ${journal.length === 1 ? "запись" : "записей"}. Можно написать новую или прочитать старую.`
            : "Здесь можно написать свою запись и потом открыть архив прошлых страниц."}
        </p>
      </Link>

      {bodyChapter ? (
        <Link to="/body" className="frame plaque">
          <p className="kicker">глава тела {bodyChapter.number}</p>
          <h2>{bodyChapter.title}</h2>
          <p>{bodyChapter.task}</p>
        </Link>
      ) : (
        <Link to="/body" className="frame plaque">
          <p className="kicker">тело</p>
          <h2>Главы тела закрыты</h2>
          <p>Неделя тела собрана. Можно держать ритм дальше.</p>
        </Link>
      )}

      <section className="stack">
        <h2 className="section-title">Территории</h2>
        <div className="stats">
          {territories.map((territory) => (
            <Link key={territory.id} to={territory.href} className="frame chamber plaque">
              <span className="chamber-title">{territory.title}</span>
              <span className="muted">{territory.metric}</span>
              <span className="stat-value">{territory.integrity}</span>
              <div className="meter">
                <span style={{ width: `${territory.integrity}%` }} />
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="frame stack">
        <Link to="/quests" className="chamber-title">
          Что ещё открыто
        </Link>
        {openQuests.length ? (
          openQuests.slice(0, 4).map((quest) => (
            <Link key={quest.id} to="/quests" className="list-item plaque">
              {quest.title}
            </Link>
          ))
        ) : (
          <p className="muted">Текущие квесты закрыты. Можно бить врага дальше.</p>
        )}
      </section>

      <section className="stack">
        <h2 className="section-title">Куда идти</h2>
        <div className="chambers">
          <Link to="/raid" className="chamber plaque">
            <span className="chamber-title">Рейд</span>
            <p>Сначала демоны, потом босс греха, потом закрытие главы.</p>
          </Link>
          <Link to="/path" className="chamber plaque">
            <span className="chamber-title">Путь</span>
            <p>Три выбора после нового ранга.</p>
          </Link>
          <Link to="/inventory" className="chamber plaque">
            <span className="chamber-title">Склад</span>
            <p>Добыча с павших врагов.</p>
          </Link>
          <Link to="/body" className="chamber chamber-body plaque">
            <span className="chamber-title">Тело</span>
            <p>Главы тела: тренировки открывают следующую.</p>
          </Link>
          <Link to="/board" className="chamber plaque">
            <span className="chamber-title">Рейтинг</span>
            <p>Соперники Системы. Простой поднимает их силу.</p>
          </Link>
          <Link to="/talk" className="chamber plaque">
            <span className="chamber-title">Разговор</span>
            <p>Ответ системе тоже считается ходом.</p>
          </Link>
          <Link to="/journal" className="chamber plaque">
            <span className="chamber-title">Записи</span>
            <p>Свои страницы и архив прошлых записей.</p>
          </Link>
        </div>
      </section>

      <section className="frame stack">
        <Link to="/notes" className="chamber-title">
          Последние записи истории
        </Link>
        {state.player.chronicle.slice(0, 3).map((entry) => (
          <Link key={entry.id} to={storyHref(entry.text)} className="plain-item plaque">
            <p>{entry.text}</p>
          </Link>
        ))}
      </section>

      <Link to="/settings" className="frame plaque">
        Защита и доступ
      </Link>

      <Link to="/guide" className="guide-plaque plaque">
        <p className="kicker">руководство</p>
        <h2>Как играть и не ослабнуть</h2>
        <p>Правила дня, боя, ранга и просрочки. Открой, если забыл, что делать дальше.</p>
      </Link>
    </div>
  );
}
