import { useMemo, useState } from "react";
import { monthKey, newId, todayKey } from "../lib/ids";
import { formatMoney, monthlyCost, parseAmount } from "../lib/money";
import { useStore } from "../store/Store";
import type { CashflowItem, LedgerItem, Subscription } from "../types";

export function FinancePage() {
  const { state, saveLedger, deleteLedger, saveCashflow, deleteCashflow, saveSubscription, deleteSubscription } =
    useStore();
  const [month, setMonth] = useState(monthKey());
  const [ledgerDraft, setLedgerDraft] = useState<LedgerItem>({
    id: newId("ledger"),
    name: "",
    kind: "asset",
    amount: 0,
  });
  const [flowDraft, setFlowDraft] = useState<CashflowItem>({
    id: newId("flow"),
    month: monthKey(),
    kind: "expense",
    category: "",
    title: "",
    amount: 0,
  });
  const [subDraft, setSubDraft] = useState<Subscription>({
    id: newId("sub"),
    name: "",
    amount: 0,
    cycle: "month",
    nextCharge: todayKey(),
    active: true,
  });

  const monthRows = state.finance.cashflow.filter((item) => item.month === month);
  const income = monthRows.filter((item) => item.kind === "income").reduce((sum, item) => sum + item.amount, 0);
  const expense = monthRows.filter((item) => item.kind === "expense").reduce((sum, item) => sum + item.amount, 0);
  const assets = state.finance.ledger
    .filter((item) => item.kind === "asset")
    .reduce((sum, item) => sum + item.amount, 0);
  const liabilities = state.finance.ledger
    .filter((item) => item.kind === "liability")
    .reduce((sum, item) => sum + item.amount, 0);
  const burn = useMemo(
    () =>
      state.finance.subscriptions
        .filter((item) => item.active)
        .reduce((sum, item) => sum + monthlyCost(item.amount, item.cycle), 0),
    [state.finance.subscriptions],
  );

  return (
    <div className="stack">
      <header className="page-head">
        <div>
          <h1>Финансы</h1>
          <p className="lede">Баланс, движение месяца и подписки. Суммы считаются сразу после сохранения.</p>
        </div>
      </header>

      <section className="stats">
        <button className="frame plaque" type="button" onClick={() => document.getElementById("ledger")?.scrollIntoView({ behavior: "smooth" })}>
          <span className="stat-value">{formatMoney(assets - liabilities)}</span>
          <span className="muted">чистый капитал</span>
        </button>
        <button className="frame plaque" type="button" onClick={() => document.getElementById("cashflow")?.scrollIntoView({ behavior: "smooth" })}>
          <span className="stat-value money-pos">{formatMoney(income)}</span>
          <span className="muted">доход месяца</span>
        </button>
        <button className="frame plaque" type="button" onClick={() => document.getElementById("cashflow")?.scrollIntoView({ behavior: "smooth" })}>
          <span className="stat-value money-neg">{formatMoney(expense)}</span>
          <span className="muted">расход месяца</span>
        </button>
        <button className="frame plaque" type="button" onClick={() => document.getElementById("subs")?.scrollIntoView({ behavior: "smooth" })}>
          <span className="stat-value">{formatMoney(burn)}</span>
          <span className="muted">подписки в месяц</span>
        </button>
      </section>

      <section id="ledger" className="frame stack">
        <h2>Баланс</h2>
        <form
          className="toolbar"
          onSubmit={(event) => {
            event.preventDefault();
            if (!ledgerDraft.name.trim()) return;
            saveLedger(ledgerDraft);
            setLedgerDraft({ id: newId("ledger"), name: "", kind: "asset", amount: 0 });
          }}
        >
          <input
            placeholder="Счёт или долг"
            value={ledgerDraft.name}
            onChange={(event) => setLedgerDraft({ ...ledgerDraft, name: event.target.value })}
          />
          <select
            value={ledgerDraft.kind}
            onChange={(event) =>
              setLedgerDraft({ ...ledgerDraft, kind: event.target.value as LedgerItem["kind"] })
            }
          >
            <option value="asset">Актив</option>
            <option value="liability">Обязательство</option>
          </select>
          <input
            placeholder="Сумма"
            value={ledgerDraft.amount || ""}
            onChange={(event) => setLedgerDraft({ ...ledgerDraft, amount: parseAmount(event.target.value) })}
          />
          <button className="btn btn-solid" type="submit">
            Добавить в баланс
          </button>
        </form>
        <table>
          <thead>
            <tr>
              <th>Название</th>
              <th>Тип</th>
              <th>Сумма</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {state.finance.ledger.map((item) => (
              <tr key={item.id}>
                <td>{item.name}</td>
                <td>{item.kind === "asset" ? "Актив" : "Обязательство"}</td>
                <td className={item.kind === "asset" ? "money-pos" : "money-neg"}>{formatMoney(item.amount)}</td>
                <td>
                  <button className="btn btn-danger" type="button" onClick={() => deleteLedger(item.id)}>
                    Удалить
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!state.finance.ledger.length ? <p className="empty">Баланс пока пуст.</p> : null}
      </section>

      <section id="cashflow" className="frame stack">
        <div className="toolbar">
          <h2>Движение месяца</h2>
          <input type="month" value={month} onChange={(event) => setMonth(event.target.value)} />
        </div>
        <form
          className="toolbar"
          onSubmit={(event) => {
            event.preventDefault();
            if (!flowDraft.title.trim()) return;
            saveCashflow({ ...flowDraft, month });
            setFlowDraft({
              id: newId("flow"),
              month,
              kind: "expense",
              category: "",
              title: "",
              amount: 0,
            });
          }}
        >
          <select
            value={flowDraft.kind}
            onChange={(event) =>
              setFlowDraft({ ...flowDraft, kind: event.target.value as CashflowItem["kind"] })
            }
          >
            <option value="income">Доход</option>
            <option value="expense">Расход</option>
          </select>
          <input
            placeholder="Категория"
            value={flowDraft.category}
            onChange={(event) => setFlowDraft({ ...flowDraft, category: event.target.value })}
          />
          <input
            placeholder="Запись"
            value={flowDraft.title}
            onChange={(event) => setFlowDraft({ ...flowDraft, title: event.target.value })}
          />
          <input
            placeholder="Сумма"
            value={flowDraft.amount || ""}
            onChange={(event) => setFlowDraft({ ...flowDraft, amount: parseAmount(event.target.value) })}
          />
          <button className="btn btn-solid" type="submit">
            Добавить запись
          </button>
        </form>
        <table>
          <thead>
            <tr>
              <th>Тип</th>
              <th>Категория</th>
              <th>Запись</th>
              <th>Сумма</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {monthRows.map((item) => (
              <tr key={item.id}>
                <td>{item.kind === "income" ? "Доход" : "Расход"}</td>
                <td>{item.category}</td>
                <td>{item.title}</td>
                <td className={item.kind === "income" ? "money-pos" : "money-neg"}>{formatMoney(item.amount)}</td>
                <td>
                  <button className="btn btn-danger" type="button" onClick={() => deleteCashflow(item.id)}>
                    Удалить
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!monthRows.length ? <p className="empty">В этом месяце записей нет.</p> : null}
        <p>
          Итог месяца:{" "}
          <strong className={income - expense >= 0 ? "money-pos" : "money-neg"}>
            {formatMoney(income - expense)}
          </strong>
        </p>
      </section>

      <section id="subs" className="frame stack">
        <h2>Подписки</h2>
        <form
          className="toolbar"
          onSubmit={(event) => {
            event.preventDefault();
            if (!subDraft.name.trim()) return;
            saveSubscription(subDraft);
            setSubDraft({
              id: newId("sub"),
              name: "",
              amount: 0,
              cycle: "month",
              nextCharge: todayKey(),
              active: true,
            });
          }}
        >
          <input
            placeholder="Сервис"
            value={subDraft.name}
            onChange={(event) => setSubDraft({ ...subDraft, name: event.target.value })}
          />
          <input
            placeholder="Сумма"
            value={subDraft.amount || ""}
            onChange={(event) => setSubDraft({ ...subDraft, amount: parseAmount(event.target.value) })}
          />
          <select
            value={subDraft.cycle}
            onChange={(event) =>
              setSubDraft({ ...subDraft, cycle: event.target.value as Subscription["cycle"] })
            }
          >
            <option value="month">Каждый месяц</option>
            <option value="year">Раз в год</option>
          </select>
          <input
            type="date"
            value={subDraft.nextCharge}
            onChange={(event) => setSubDraft({ ...subDraft, nextCharge: event.target.value })}
          />
          <button className="btn btn-solid" type="submit">
            Добавить подписку
          </button>
        </form>
        <table>
          <thead>
            <tr>
              <th>Сервис</th>
              <th>Сумма</th>
              <th>Цикл</th>
              <th>Следующее списание</th>
              <th>В месяц</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {state.finance.subscriptions.map((item) => (
              <tr key={item.id}>
                <td>{item.name}</td>
                <td>{formatMoney(item.amount)}</td>
                <td>{item.cycle === "month" ? "Месяц" : "Год"}</td>
                <td>{item.nextCharge}</td>
                <td>{formatMoney(monthlyCost(item.amount, item.cycle))}</td>
                <td>
                  <button className="btn btn-danger" type="button" onClick={() => deleteSubscription(item.id)}>
                    Удалить
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!state.finance.subscriptions.length ? <p className="empty">Подписок пока нет.</p> : null}
      </section>
    </div>
  );
}
