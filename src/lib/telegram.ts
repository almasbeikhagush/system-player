type TelegramWebApp = {
  ready: () => void;
  expand: () => void;
  disableVerticalSwipes?: () => void;
  setHeaderColor?: (color: string) => void;
  setBackgroundColor?: (color: string) => void;
  onEvent?: (event: "viewportChanged", handler: () => void) => void;
  viewportHeight?: number;
  viewportStableHeight?: number;
  HapticFeedback?: { impactOccurred: (style: "light" | "medium" | "heavy") => void };
  initData?: string;
  initDataUnsafe?: { user?: { first_name?: string; username?: string } };
  platform?: string;
  openInvoice?: (url: string, callback?: (status: string) => void) => void;
};

declare global {
  interface Window {
    Telegram?: { WebApp?: TelegramWebApp };
  }
}

export function getTelegram() {
  return window.Telegram?.WebApp;
}

function applyViewport(app: TelegramWebApp) {
  const height = app.viewportStableHeight || app.viewportHeight;
  if (height) {
    document.documentElement.style.setProperty("--tg-viewport-stable-height", `${height}px`);
  }
}

export function bootTelegram() {
  const app = getTelegram();
  if (!app) return null;
  app.ready();
  app.expand();
  app.disableVerticalSwipes?.();
  app.setHeaderColor?.("#050308");
  app.setBackgroundColor?.("#050308");
  applyViewport(app);
  app.onEvent?.("viewportChanged", () => applyViewport(app));
  return app;
}

export function haptic() {
  getTelegram()?.HapticFeedback?.impactOccurred("medium");
}

export function telegramUserName() {
  const user = getTelegram()?.initDataUnsafe?.user;
  return user?.first_name || user?.username || "";
}

export function isTelegramMiniApp() {
  return Boolean(getTelegram()?.platform && getTelegram()?.platform !== "unknown");
}

export function telegramInitData() {
  return getTelegram()?.initData || "";
}
