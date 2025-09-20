import React from 'react';
import styles from './SideBlock.module.scss';

interface SideBlockProps {
  name: string;
  children: React.ReactNode;
}

export default function SideBlock({ name, children }: SideBlockProps) {
  return (
    <div className={styles.sideBlock}>
      <div className={styles.tab}>
        <span className={styles.tabName}>{name}</span>
      </div>
      <div className={styles.content}>
        {children}
      </div>
    </div>
  );
}