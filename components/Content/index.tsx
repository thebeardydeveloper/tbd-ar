import React from 'react';
import styles from './Content.module.scss';

export default function Content({ children }: { children: React.ReactNode }) {
  return (
    <section className={styles.content}>
      {children}
    </section>
  );
}
