"use client";

import React from "react";
import { useI18n } from '@/i18n/translator';
import styles from "./LanguageSwitcher.module.scss";

export default function LanguageSwitcher() {
  const { locale, setLocale, t } = useI18n();

  return (
    <div className={styles.switcher}>
      <button
        type="button"
        className={`${styles.button} ${locale === "es" ? styles.active : ""}`}
        onClick={() => setLocale("es")}
        aria-pressed={locale === "es"}
        title={t("lang.es")}
      >
          {t("lang.es")}
      </button>
      <button
        type="button"
        className={`${styles.button} ${locale === "en" ? styles.active : ""}`}
        onClick={() => setLocale("en")}
        aria-pressed={locale === "en"}
        title={t("lang.en")}
      >
          {t("lang.en")}
      </button>
    </div>
  );
}
