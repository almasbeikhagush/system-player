import { useMemo, useState } from "react";
import { todayKey } from "../lib/ids";
import { emptyContact, useStore } from "../store/Store";
import type { Contact } from "../types";

export function CrmPage() {
  const { state, saveContact, deleteContact } = useStore();
  const [query, setQuery] = useState("");
  const [onlyDue, setOnlyDue] = useState(false);
  const [selectedId, setSelectedId] = useState(state.contacts[0]?.id ?? "");
  const [draft, setDraft] = useState<Omit<Contact, "updatedAt"> | null>(null);
  const today = todayKey();

  const contacts = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return state.contacts.filter((contact) => {
      const hay = `${contact.name} ${contact.role} ${contact.circle} ${contact.nextStep}`.toLowerCase();
      const due = !onlyDue || (contact.followUp && contact.followUp <= today);
      return hay.includes(needle) && due;
    });
  }, [onlyDue, query, state.contacts, today]);

  const selected = state.contacts.find((contact) => contact.id === selectedId) ?? contacts[0];
  const editing = draft ?? selected;
  const dueCount = state.contacts.filter((contact) => contact.followUp && contact.followUp <= today).length;

  return (
    <div className="stack">
      <header className="page-head">
        <div>
          <h1>Люди</h1>
          <p className="lede">
            Карточка человека: кто это, когда говорили и какой следующий шаг. Сейчас ждут
            продолжения: {dueCount}.
          </p>
        </div>
        <button
          className="btn btn-solid"
          type="button"
          onClick={() => {
            const next = emptyContact();
            setDraft(next);
            setSelectedId(next.id);
          }}
        >
          Новый контакт
        </button>
      </header>

      <div className="toolbar">
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Найти человека"
        />
        <button className="btn" type="button" onClick={() => setOnlyDue((value) => !value)}>
          {onlyDue ? "Показать всех" : "Только ждущие ответа"}
        </button>
      </div>

      <div className="split">
        <div className="list">
          {contacts.map((contact) => (
            <button
              key={contact.id}
              type="button"
              className={`list-item${selected?.id === contact.id && !draft ? " active" : ""}`}
              onClick={() => {
                setDraft(null);
                setSelectedId(contact.id);
              }}
            >
              {contact.name}
              {contact.followUp ? <div className="muted">вернуться {contact.followUp}</div> : null}
            </button>
          ))}
          {!contacts.length ? (
            <p className="empty">Контактов пока нет. Добавьте первого человека из вашего круга.</p>
          ) : null}
        </div>

        {editing ? (
          <form
            className="frame stack"
            onSubmit={(event) => {
              event.preventDefault();
              if (!editing.name.trim()) return;
              try {
                saveContact(editing);
                setSelectedId(editing.id);
                setDraft(null);
              } catch (error) {
                window.alert(error instanceof Error ? error.message : "Не удалось сохранить контакт.");
              }
            }}
          >
            <label className="field">
              <span>Имя</span>
              <input
                value={editing.name}
                onChange={(event) => setDraft({ ...editing, name: event.target.value })}
              />
            </label>
            <label className="field">
              <span>Роль</span>
              <input
                value={editing.role}
                onChange={(event) => setDraft({ ...editing, role: event.target.value })}
              />
            </label>
            <label className="field">
              <span>Круг</span>
              <input
                value={editing.circle}
                onChange={(event) => setDraft({ ...editing, circle: event.target.value })}
              />
            </label>
            <label className="field">
              <span>Телефон</span>
              <input
                value={editing.phone}
                onChange={(event) => setDraft({ ...editing, phone: event.target.value })}
              />
            </label>
            <label className="field">
              <span>Почта</span>
              <input
                value={editing.email}
                onChange={(event) => setDraft({ ...editing, email: event.target.value })}
              />
            </label>
            <label className="field">
              <span>Последний контакт</span>
              <input
                type="date"
                value={editing.lastContact}
                onChange={(event) => setDraft({ ...editing, lastContact: event.target.value })}
              />
            </label>
            <label className="field">
              <span>Следующий шаг</span>
              <input
                value={editing.nextStep}
                onChange={(event) => setDraft({ ...editing, nextStep: event.target.value })}
              />
            </label>
            <label className="field">
              <span>Вернуться к разговору</span>
              <input
                type="date"
                value={editing.followUp}
                onChange={(event) => setDraft({ ...editing, followUp: event.target.value })}
              />
            </label>
            <label className="field">
              <span>Заметки</span>
              <textarea
                value={editing.notes}
                onChange={(event) => setDraft({ ...editing, notes: event.target.value })}
              />
            </label>
            <div className="actions">
              <button className="btn btn-solid" type="submit">
                Сохранить контакт
              </button>
              <button
                className="btn"
                type="button"
                onClick={() =>
                  setDraft({
                    ...editing,
                    lastContact: today,
                  })
                }
              >
                Отметить разговор сегодня
              </button>
              {state.contacts.some((contact) => contact.id === editing.id) ? (
                <button
                  className="btn btn-danger"
                  type="button"
                  onClick={() => {
                    deleteContact(editing.id);
                    setDraft(null);
                    setSelectedId("");
                  }}
                >
                  Удалить
                </button>
              ) : null}
            </div>
          </form>
        ) : (
          <p className="empty">Выберите контакт или создайте новый.</p>
        )}
      </div>
    </div>
  );
}
