import { createHmac, timingSafeEqual } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const STORE = join(process.cwd(), "server", "payments-store.json");

function json(res, status, body) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.end(JSON.stringify(body));
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    req.on("data", (chunk) => chunks.push(chunk));
    req.on("end", () => {
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString("utf8") || "{}"));
      } catch (error) {
        reject(error);
      }
    });
    req.on("error", reject);
  });
}

function loadStore() {
  if (!existsSync(STORE)) return { orders: {}, updateOffset: 0 };
  try {
    return JSON.parse(readFileSync(STORE, "utf8"));
  } catch {
    return { orders: {}, updateOffset: 0 };
  }
}

function saveStore(store) {
  writeFileSync(STORE, JSON.stringify(store, null, 2), "utf8");
}

function botToken() {
  return String(process.env.TELEGRAM_BOT_TOKEN || "").trim();
}

export async function paymentStatus() {
  const connected = Boolean(botToken());
  let bot = "";
  if (connected) {
    try {
      const me = await telegram("getMe", {});
      bot = me?.result?.username || "";
    } catch {
      bot = "";
    }
  }
  return {
    connected: connected && Boolean(bot),
    bot,
    reason: bot
      ? `Бот @${bot} подключён. Счета звёзд создаёт сервер.`
      : connected
        ? "Токен сохранён, но Telegram его не подтвердил."
        : "Токен бота Telegram не задан. Оплата звёздами пока не проводится.",
    prices: {
      pro: Number(process.env.PRO_STARS || 150),
      friend: Number(process.env.FRIEND_STARS || 99),
    },
  };
}

function checkTelegramInitData(initData) {
  const token = botToken();
  if (!token || !initData) return null;
  const params = new URLSearchParams(initData);
  const hash = params.get("hash");
  if (!hash) return null;
  params.delete("hash");
  const dataCheck = [...params.entries()]
    .sort(([left], [right]) => left.localeCompare(right))
    .map(([key, value]) => `${key}=${value}`)
    .join("\n");
  const secret = createHmac("sha256", "WebAppData").update(token).digest();
  const digest = createHmac("sha256", secret).update(dataCheck).digest("hex");
  const left = Buffer.from(digest, "hex");
  const right = Buffer.from(hash, "hex");
  if (left.length !== right.length || !timingSafeEqual(left, right)) return null;
  const authDate = Number(params.get("auth_date") || 0);
  if (!authDate || Date.now() / 1000 - authDate > 86400) return null;
  try {
    return JSON.parse(params.get("user") || "null");
  } catch {
    return null;
  }
}

async function telegram(method, body) {
  const response = await fetch(`https://api.telegram.org/bot${botToken()}/${method}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  return response.json();
}

function paidOrdersFor(userId) {
  return Object.entries(loadStore().orders)
    .filter(([, order]) => order.userId === userId && order.paid)
    .map(([orderId, order]) => ({ orderId, kind: order.kind }));
}

function entitlementsFor(userId) {
  const paid = paidOrdersFor(userId);
  return {
    pro: paid.some((order) => order.kind === "pro"),
    friend: paid.some((order) => order.kind === "friend"),
    orderIds: paid.map((order) => order.orderId),
  };
}

function markPaid(payload, extra = {}) {
  if (!payload) return false;
  const store = loadStore();
  const order = store.orders[payload];
  if (!order) return false;
  if (extra.currency && extra.currency !== "XTR") return false;
  if (extra.totalAmount != null && Number(extra.totalAmount) !== Number(order.stars)) return false;
  store.orders[payload] = {
    ...order,
    telegramPaymentChargeId: extra.telegramPaymentChargeId || order.telegramPaymentChargeId,
    paid: true,
    paidAt: new Date().toISOString(),
  };
  saveStore(store);
  return true;
}

async function answerCheckout(query) {
  const store = loadStore();
  const order = store.orders[query.invoice_payload];
  const ok =
    Boolean(order) &&
    query.currency === "XTR" &&
    Number(query.total_amount) === Number(order.stars);
  await telegram("answerPreCheckoutQuery", {
    pre_checkout_query_id: query.id,
    ok,
    error_message: ok ? undefined : "Счёт не найден или сумма не совпала.",
  });
}

async function pullPayments() {
  if (!botToken()) return;
  const store = loadStore();
  const data = await telegram("getUpdates", {
    offset: store.updateOffset || 0,
    timeout: 0,
    allowed_updates: ["message", "pre_checkout_query"],
  });
  if (!data?.ok || !Array.isArray(data.result)) return;
  for (const update of data.result) {
    store.updateOffset = update.update_id + 1;
    if (update.pre_checkout_query?.id) {
      await answerCheckout(update.pre_checkout_query);
    }
    const payment = update.message?.successful_payment;
    if (payment?.invoice_payload) {
      const order = store.orders[payment.invoice_payload];
      if (
        order &&
        payment.currency === "XTR" &&
        Number(payment.total_amount) === Number(order.stars)
      ) {
        store.orders[payment.invoice_payload] = {
          ...order,
          paid: true,
          paidAt: new Date().toISOString(),
          telegramPaymentChargeId: payment.telegram_payment_charge_id,
        };
      }
    }
  }
  saveStore(store);
}

export async function handlePayStatus(_req, res) {
  json(res, 200, await paymentStatus());
}

export async function handleSaveBotToken(req, res) {
  const host = String(req.headers.host || "");
  if (!host.startsWith("localhost") && !host.startsWith("127.0.0.1")) {
    json(res, 403, { error: "Токен бота можно задать только на этом компьютере." });
    return;
  }
  if (req.method !== "POST") {
    json(res, 405, { error: "Нужен POST." });
    return;
  }
  let payload;
  try {
    payload = await readBody(req);
  } catch {
    json(res, 400, { error: "Токен не прочитан." });
    return;
  }
  const token = String(payload.token || "").trim();
  if (token.length < 20) {
    json(res, 400, { error: "Токен слишком короткий." });
    return;
  }
  process.env.TELEGRAM_BOT_TOKEN = token;
  const status = await paymentStatus();
  if (!status.connected) {
    process.env.TELEGRAM_BOT_TOKEN = "";
    json(res, 400, { error: status.reason });
    return;
  }
  const { writeEnvValue } = await import("./envfile.mjs");
  writeEnvValue("TELEGRAM_BOT_TOKEN", token);
  json(res, 200, status);
}

export async function handleInvoice(req, res) {
  if (req.method !== "POST") {
    json(res, 405, { error: "Нужен POST." });
    return;
  }
  if (!botToken()) {
    json(res, 503, { error: "Токен бота Telegram не задан. Счёт не создан." });
    return;
  }
  let payload;
  try {
    payload = await readBody(req);
  } catch {
    json(res, 400, { error: "Счёт не прочитан." });
    return;
  }
  const kind = payload.kind === "friend" ? "friend" : "pro";
  const user = checkTelegramInitData(String(payload.initData || ""));
  if (!user?.id) {
    json(res, 403, { error: "Оплата открывается только из Telegram Mini App с живой подписью запуска." });
    return;
  }
  const stars = kind === "friend" ? Number(process.env.FRIEND_STARS || 99) : Number(process.env.PRO_STARS || 150);
  const orderId = `${kind}-${user.id}-${Date.now()}`;
  const created = await telegram("createInvoiceLink", {
    title: kind === "friend" ? "Вернуть друга" : "Pro Системы",
    description:
      kind === "friend"
        ? "Возвращает разговор с системой после ранга S."
        : "Открывает Pro: полный граф и снятые лимиты Free.",
    payload: orderId,
    currency: "XTR",
    prices: [{ label: kind === "friend" ? "Вернуть друга" : "Pro", amount: stars }],
  });
  if (!created?.ok || !created.result) {
    json(res, 502, { error: "Telegram не создал счёт." });
    return;
  }
  const store = loadStore();
  store.orders[orderId] = {
    kind,
    userId: user.id,
    stars,
    paid: false,
    createdAt: new Date().toISOString(),
  };
  saveStore(store);
  json(res, 200, { orderId, url: created.result, stars });
}

export async function handleOrderStatus(req, res) {
  if (req.method !== "POST") {
    json(res, 405, { error: "Нужен POST." });
    return;
  }
  let payload;
  try {
    payload = await readBody(req);
  } catch {
    json(res, 400, { error: "Счёт не прочитан." });
    return;
  }
  const user = checkTelegramInitData(String(payload.initData || ""));
  if (!user?.id) {
    json(res, 403, { error: "Статус оплаты открывается только из Telegram Mini App с живой подписью запуска." });
    return;
  }
  const orderId = String(payload.orderId || "");
  await pullPayments();
  const order = loadStore().orders[orderId];
  if (!order || order.userId !== user.id) {
    json(res, 404, { error: "Счёт не найден." });
    return;
  }
  json(res, 200, { orderId, kind: order.kind, paid: Boolean(order.paid) });
}

export async function handleEntitlements(req, res) {
  if (req.method !== "POST") {
    json(res, 405, { error: "Нужен POST." });
    return;
  }
  let payload;
  try {
    payload = await readBody(req);
  } catch {
    json(res, 400, { error: "Доступ не прочитан." });
    return;
  }
  const user = checkTelegramInitData(String(payload.initData || ""));
  if (!user?.id) {
    json(res, 403, { error: "Доступ проверяется только из Telegram Mini App с живой подписью запуска." });
    return;
  }
  await pullPayments();
  json(res, 200, entitlementsFor(user.id));
}

export async function handleTelegramWebhook(req, res) {
  const secret = String(process.env.TELEGRAM_WEBHOOK_SECRET || "");
  if (!secret) {
    json(res, 503, { error: "Вебхук не настроен. Оплата подтверждается только сервером." });
    return;
  }
  if (req.headers["x-telegram-bot-api-secret-token"] !== secret) {
    json(res, 403, { error: "Подпись вебхука не совпала." });
    return;
  }
  let update;
  try {
    update = await readBody(req);
  } catch {
    json(res, 400, { error: "Вебхук не прочитан." });
    return;
  }
  if (update.pre_checkout_query?.id) {
    await answerCheckout(update.pre_checkout_query);
  }
  const payment = update.message?.successful_payment;
  if (payment?.invoice_payload) {
    markPaid(payment.invoice_payload, {
      telegramPaymentChargeId: payment.telegram_payment_charge_id,
      currency: payment.currency,
      totalAmount: payment.total_amount,
    });
  }
  json(res, 200, { ok: true });
}
