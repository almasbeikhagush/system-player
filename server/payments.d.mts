import type { IncomingMessage, ServerResponse } from "node:http";

export function paymentStatus(): Promise<{
  connected: boolean;
  bot: string;
  reason: string;
  prices: { pro: number; friend: number };
}>;
export function handlePayStatus(req: IncomingMessage, res: ServerResponse): Promise<void>;
export function handleSaveBotToken(req: IncomingMessage, res: ServerResponse): Promise<void>;
export function handleInvoice(req: IncomingMessage, res: ServerResponse): Promise<void>;
export function handleOrderStatus(req: IncomingMessage, res: ServerResponse): Promise<void>;
export function handleEntitlements(req: IncomingMessage, res: ServerResponse): Promise<void>;
export function handleTelegramWebhook(req: IncomingMessage, res: ServerResponse): Promise<void>;
