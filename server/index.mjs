import { createReadStream, existsSync, readFileSync, statSync } from "node:fs";
import { createServer } from "node:http";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import {
  handleEntitlements,
  handleInvoice,
  handleOrderStatus,
  handlePayStatus,
  handleSaveBotToken,
  handleTelegramWebhook,
} from "./payments.mjs";

const root = fileURLToPath(new URL("..", import.meta.url));
const dist = join(root, "dist");

function loadEnvFile() {
  const file = join(root, ".env");
  if (!existsSync(file)) return;
  for (const line of readFileSync(file, "utf8").split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const split = trimmed.indexOf("=");
    if (split < 1) continue;
    const key = trimmed.slice(0, split).trim();
    const value = trimmed.slice(split + 1).trim();
    if (!process.env[key]) process.env[key] = value;
  }
}

loadEnvFile();
const port = Number(process.env.PORT || 4173);

const types = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".svg": "image/svg+xml",
  ".json": "application/json; charset=utf-8",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
};

function sendFile(res, file) {
  res.statusCode = 200;
  res.setHeader("Content-Type", types[extname(file)] || "application/octet-stream");
  createReadStream(file).pipe(res);
}

createServer(async (req, res) => {
  const url = new URL(req.url || "/", `http://${req.headers.host}`);
  if (url.pathname === "/api/pay-status") {
    await handlePayStatus(req, res);
    return;
  }
  if (url.pathname === "/api/bot-token") {
    await handleSaveBotToken(req, res);
    return;
  }
  if (url.pathname === "/api/invoice") {
    await handleInvoice(req, res);
    return;
  }
  if (url.pathname === "/api/order-status") {
    await handleOrderStatus(req, res);
    return;
  }
  if (url.pathname === "/api/entitlements") {
    await handleEntitlements(req, res);
    return;
  }
  if (url.pathname === "/api/telegram-webhook") {
    await handleTelegramWebhook(req, res);
    return;
  }

  const safe = normalize(url.pathname).replace(/^(\.\.[/\\])+/, "");
  const file = join(dist, safe === "/" ? "index.html" : safe);
  if (existsSync(file) && statSync(file).isFile()) {
    sendFile(res, file);
    return;
  }
  sendFile(res, join(dist, "index.html"));
}).listen(port, () => {
  console.log(`Система слушает http://localhost:${port}`);
});
