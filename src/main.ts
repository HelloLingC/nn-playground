import { App } from './app';
import { applyStaticTranslations, getLang, setLang } from './i18n';

applyStaticTranslations();

const app = new App();

const langToggle = document.getElementById('langToggle')!;
langToggle.addEventListener('click', () => {
  setLang(getLang() === 'zh' ? 'en' : 'zh');
});