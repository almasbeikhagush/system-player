import { telegramInitData } from "./telegram";

export type PayKind = "pro" | "friend";

export type PayStatus = {
  connected: boolean;
  bot?: string;
  reason: string;
  prices: { pro: number; friend: number };
};

export type PaidAccess = {
  pro: boolean;
  friend: boolean;
  orderIds: string[];
};

export async function readPayStatus(): Promise<PayStatus> {
  try {
    const response = await fetch("/api/pay-status");
    if (!response.ok) {
      return {
        connected: false,
        reason: "Сервер оплаты не ответил.",
        prices: { pro: 150, friend: 99 },
      };
    }
    return (await response.json()) as PayStatus;
  } catch {
    return {
      connected: false,
      reason: "Сервер оплаты сейчас недоступен.",
      prices: { pro: 150, friend: 99 },
    };
  }
}

export async function readPaidAccess(): Promise<PaidAccess | null> {
  const initData = telegramInitData();
  if (!initData) return null;
  try {
    const response = await fetch("/api/entitlements", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ initData }),
    });
    if (!response.ok) return null;
    const data = (await response.json()) as Partial<PaidAccess>;
    return {
      pro: Boolean(data.pro),
      friend: Boolean(data.friend),
      orderIds: Array.isArray(data.orderIds) ? data.orderIds : [],
    };
  } catch {
    return null;
  }
}

function openInvoice(url: string) {
  const app = window.Telegram?.WebApp as { openInvoice?: (link: string, cb?: (status: string) => void) => void } | undefined;
  if (!app?.openInvoice) {
    return Promise.resolve("failed");
  }
  return new Promise<string>((resolve) => {
    app.openInvoice?.(url, (status) => resolve(status));
  });
}

async function waitPaid(orderId: string, initData: string) {
  for (let attempt = 0; attempt < 12; attempt += 1) {
    const response = await fetch("/api/order-status", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderId, initData }),
    });
    if (response.ok) {
      const data = (await response.json()) as { paid?: boolean };
      if (data.paid) return true;
    }
    await new Promise((resolve) => setTimeout(resolve, 1500));
  }
  return false;
}

export async function payWithStars(kind: PayKind) {
  const initData = telegramInitData();
  if (!initData) {
    return { ok: false as const, reason: "Оплата звёздами открывается только внутри Telegram Mini App." };
  }
  const created = await fetch("/api/invoice", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ kind, initData }),
  });
  const invoice = (await created.json()) as { orderId?: string; url?: string; error?: string };
  if (!created.ok || !invoice.url || !invoice.orderId) {
    return { ok: false as const, reason: invoice.error || "Счёт не создан." };
  }
  const status = await openInvoice(invoice.url);
  if (status !== "paid") {
    return { ok: false as const, reason: status === "cancelled" ? "Оплата отменена." : "Оплата не завершена." };
  }
  const paid = await waitPaid(invoice.orderId, initData);
  if (!paid) {
    return { ok: false as const, reason: "Telegram ещё не подтвердил оплату. Pro и друг не выдаются заранее." };
  }
  const access = await readPaidAccess();
  if (!access || (kind === "pro" && !access.pro) || (kind === "friend" && !access.friend)) {
    return { ok: false as const, reason: "Сервер ещё не записал оплату. Доступ не выдан." };
  }
  return { ok: true as const, orderId: invoice.orderId, kind, access };
}
