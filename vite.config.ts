import type { IncomingMessage, ServerResponse } from "node:http";
import react from "@vitejs/plugin-react";
import { defineConfig, loadEnv, type Plugin } from "vite";
import {
  handleEntitlements,
  handleInvoice,
  handleOrderStatus,
  handlePayStatus,
  handleSaveBotToken,
  handleTelegramWebhook,
} from "./server/payments.mjs";

type MiddlewareServer = {
  middlewares: {
    use: (
      fn: (req: IncomingMessage, res: ServerResponse, next: () => void) => void,
    ) => void;
  };
};

function companionApi(): Plugin {
  const attach = (server: MiddlewareServer) => {
    server.middlewares.use(async (req, res, next) => {
      const url = req.url?.split("?")[0];
      if (url === "/api/pay-status") {
        await handlePayStatus(req, res);
        return;
      }
      if (url === "/api/bot-token") {
        await handleSaveBotToken(req, res);
        return;
      }
      if (url === "/api/invoice") {
        await handleInvoice(req, res);
        return;
      }
      if (url === "/api/order-status") {
        await handleOrderStatus(req, res);
        return;
      }
      if (url === "/api/entitlements") {
        await handleEntitlements(req, res);
        return;
      }
      if (url === "/api/telegram-webhook") {
        await handleTelegramWebhook(req, res);
        return;
      }
      next();
    });
  };

  return {
    name: "companion-api",
    configureServer: attach,
    configurePreviewServer: attach,
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  if (env.TELEGRAM_BOT_TOKEN) process.env.TELEGRAM_BOT_TOKEN = env.TELEGRAM_BOT_TOKEN;
  if (env.TELEGRAM_WEBHOOK_SECRET) process.env.TELEGRAM_WEBHOOK_SECRET = env.TELEGRAM_WEBHOOK_SECRET;
  if (env.PRO_STARS) process.env.PRO_STARS = env.PRO_STARS;
  if (env.FRIEND_STARS) process.env.FRIEND_STARS = env.FRIEND_STARS;

  return {
    base: "./",
    plugins: [react(), companionApi()],
    server: {
      port: 5173,
      strictPort: true,
      host: true,
    },
  };
});
