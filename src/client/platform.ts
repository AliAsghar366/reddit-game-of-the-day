// Platform adapter. Inside Reddit it calls @devvit/web/client; outside Reddit (the local
// harness and tests) it falls back to plain browser behaviour so the game stays testable.
import {
  context,
  navigateTo,
  requestExpandedMode,
  showLoginPrompt,
  showShareSheet,
  showToast,
} from '@devvit/web/client';

export const onReddit = (): boolean => !!context;

const params = new URLSearchParams(globalThis.location?.search ?? '');

/** Local harness only: identity and post day come from the page URL. */
export const devHeaders = (): Record<string, string> => {
  if (onReddit()) return {};
  const h: Record<string, string> = { 'x-al-dev-user': params.get('user') ?? 'local-player' };
  const day = params.get('day');
  if (day) h['x-al-dev-day'] = day;
  if (params.get('guest') === '1') h['x-al-dev-guest'] = '1';
  return h;
};

export const toast = (text: string): void => {
  if (onReddit()) {
    showToast(text);
    return;
  }
  const el = document.createElement('div');
  el.className = 'dev-toast';
  el.setAttribute('role', 'status');
  el.textContent = text;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 2500);
};

export const openGame = (e: MouseEvent, day: number): void => {
  if (onReddit()) {
    requestExpandedMode(e, 'game');
    return;
  }
  const q = new URLSearchParams(params);
  q.set('day', String(day));
  globalThis.location.href = `game.html?${q.toString()}`;
};

export const share = async (text: string): Promise<void> => {
  if (onReddit()) {
    await showShareSheet({ title: 'AFTERLIGHT', text });
    return;
  }
  try {
    await navigator.clipboard.writeText(text);
    toast('Copied your result.');
  } catch {
    toast(text);
  }
};

export const openUrl = (url: string): void => {
  if (onReddit()) navigateTo(url);
  else globalThis.open(url, '_blank', 'noopener');
};

/** Reddit's login prompt. The page reloads after login; /api/init then merges guest progress. */
export const login = (): void => {
  if (onReddit()) showLoginPrompt();
  else toast('Login is only available on Reddit. Use ?user=name in the local harness.');
};
