import { en } from './en';
import { ru, type Dictionary } from './ru';

export const languages = ['ru', 'en'] as const;
export type Lang = (typeof languages)[number];

export const defaultLang: Lang = 'ru';

const dictionaries: Record<Lang, Dictionary> = { ru, en };

export function getDictionary(lang: Lang): Dictionary {
  return dictionaries[lang];
}

/** Path of the page for the given language, relative to the site base. */
export function pathFor(lang: Lang): string {
  return lang === defaultLang ? '' : `${lang}/`;
}

export type { Dictionary };
