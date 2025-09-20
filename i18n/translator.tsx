"use client";

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

export type Locale = "es" | "en";

type Dict = Record<string, string>;

type I18nContextType = {
  locale: Locale;
  t: (key: string) => string;
  setLocale: (locale: Locale) => void;
};

const I18nContext = createContext<I18nContextType | undefined>(undefined);

const DICTS: Record<Locale, Dict> = {
  es: {},
  en: {},
};

function getInitialLocale(): Locale {
  if (typeof window === "undefined") return "es";
  const stored = window.localStorage.getItem("locale");
  if (stored === "en" || stored === "es") return stored;
  return "es";
}

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(getInitialLocale);
  const [dicts, setDicts] = useState<Record<Locale, Dict>>(DICTS);

  // Load dictionaries dynamically on first mount
  useEffect(() => {
    let mounted = true;
    async function load() {
      const [esDict, enDict] = await Promise.all([
        fetch("/locales/es.json").then((r) => r.json()),
        fetch("/locales/en.json").then((r) => r.json()),
      ]);
      if (!mounted) return;
      setDicts({ es: esDict, en: enDict });
    }
    load();
    return () => {
      mounted = false;
    };
  }, []);

  const setLocale = useCallback((l: Locale) => {
    setLocaleState(l);
    if (typeof window !== "undefined") {
      window.localStorage.setItem("locale", l);
      // Also reflect lang attribute on <html>
      const html = document.documentElement;
      if (html) html.setAttribute("lang", l);
    }
  }, []);

  const t = useCallback(
    (key: string) => {
      const active = dicts[locale] || {};
      return active[key] ?? key;
    },
    [dicts, locale]
  );

  const value = useMemo(() => ({ locale, t, setLocale }), [locale, t, setLocale]);

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("useI18n must be used within I18nProvider");
  return ctx;
}
