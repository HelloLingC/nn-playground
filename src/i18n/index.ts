import zh from './zh';
import en from './en';

export type Lang = 'zh' | 'en';

const translations: Record<Lang, Record<string, string>> = { zh, en };

let currentLang: Lang;
const subscribers: Set<() => void> = new Set();

function detectLang(): Lang {
  const stored = localStorage.getItem('perceptrons-lang');
  if (stored === 'zh' || stored === 'en') return stored;
  if (navigator.language.startsWith('zh')) return 'zh';
  return 'en';
}

currentLang = detectLang();

export function t(key: string): string {
  return translations[currentLang][key] ?? key;
}

export function setLang(lang: Lang): void {
  if (lang === currentLang) return;
  currentLang = lang;
  localStorage.setItem('perceptrons-lang', lang);
  document.documentElement.lang = lang;
  applyStaticTranslations();
  subscribers.forEach((cb) => cb());
}

export function getLang(): Lang {
  return currentLang;
}

export function subscribe(cb: () => void): () => void {
  subscribers.add(cb);
  return () => {
    subscribers.delete(cb);
  };
}

export function applyStaticTranslations(): void {
  document.title = t('app.title');

  const elements = document.querySelectorAll('[data-i18n]');
  elements.forEach((el) => {
    const key = el.getAttribute('data-i18n')!;
    el.textContent = t(key);
  });

  const htmlElements = document.querySelectorAll('[data-i18n-html]');
  htmlElements.forEach((el) => {
    const key = el.getAttribute('data-i18n-html')!;
    el.innerHTML = t(key);
  });
}
