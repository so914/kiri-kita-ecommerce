import { createContext, useContext, useEffect, useState } from 'react';
import en from '../i18n/en';
import fr from '../i18n/fr';
import ja from '../i18n/ja';
import zh from '../i18n/zh';
import { translateAdmin } from '../i18n/admin';

const dictionaries = { fr, en, ja, zh };

// eslint-disable-next-line react/only-export-components
export const languages = [
  { code: 'ja', label: '日本語' },
  { code: 'zh', label: '简体中文' },
  { code: 'en', label: 'English' },
  { code: 'fr', label: 'Français' },
];

const I18nContext = createContext(null);

function detectLanguage() {
  const saved = localStorage.getItem('shop_lang');
  if (dictionaries[saved]) {
    return saved;
  }
  const browser = (navigator.language || '').slice(0, 2).toLowerCase();
  return dictionaries[browser] ? browser : 'ja';
}

export function I18nProvider({ children }) {
  const [lang, setLangState] = useState(detectLanguage);
  const dictionary = dictionaries[lang];

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const setLang = (code) => {
    localStorage.setItem('shop_lang', code);
    setLangState(code);
  };

  const t = (key, vars) => {
    const text = dictionary[key] ?? en[key] ?? key;
    return text.replace(/\{(\w+)\}/g, (match, name) => (vars && vars[name] !== undefined ? vars[name] : match));
  };

  const tError = (error) => {
    const code = error?.data?.code;
    if (code && dictionary[`error.${code}`]) {
      return t(`error.${code}`, error.data);
    }
    if (error instanceof TypeError) {
      return t('error.network');
    }
    return t('error.generic');
  };

  const tCategory = (value) => (dictionary[`category.${value}`] ? t(`category.${value}`) : value);
  const ta = (text, vars) => translateAdmin(lang, text, vars);

  const formatPrice = (value, currency = 'XAF') =>
    new Intl.NumberFormat(dictionary.localeTag, {
      style: 'currency',
      currency,
      currencyDisplay: currency === 'XAF' ? 'code' : lang === 'zh' ? 'symbol' : 'narrowSymbol',
      maximumFractionDigits: 0,
    }).format(Number(value || 0));

  const formatDate = (value) =>
    new Date(value).toLocaleDateString(dictionary.localeTag, { year: 'numeric', month: 'long', day: 'numeric' });

  return (
    <I18nContext.Provider value={{ lang, setLang, t, ta, tError, tCategory, formatPrice, formatDate }}>
      {children}
    </I18nContext.Provider>
  );
}

// eslint-disable-next-line react/only-export-components
export function useI18n() {
  return useContext(I18nContext);
}
