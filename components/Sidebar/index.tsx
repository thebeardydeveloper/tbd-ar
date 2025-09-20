'use client';

import React from 'react';
import styles from './Sidebar.module.scss';
import { useI18n } from '@/i18n/translator';

export default function Sidebar() {
  const { t } = useI18n();
  return (
    <aside className={styles.aside}>
      <nav>
        <h3 className={styles.title}>{t('sidebar.title')}</h3>
        <ul className={styles.list}>
          <li><a className={styles.link} href="#">{t('sidebar.link1')}</a></li>
          <li><a className={styles.link} href="#">{t('sidebar.link2')}</a></li>
          <li><a className={styles.link} href="#">{t('sidebar.link3')}</a></li>
          <li><a className={styles.link} href="/admin">Admin</a></li>
        </ul>
      </nav>
    </aside>
  );
}
