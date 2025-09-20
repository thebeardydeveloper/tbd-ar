'use client';
import Link from 'next/link';
import styles from './dashboard.module.scss';

export default function AdminDashboard() {
  return (
    <div className={styles.dashboard}>
      <div className={styles.header}>
        <h1 className={styles.title}>Dashboard</h1>
        <p className={styles.subtitle}>Welcome to the admin panel</p>
      </div>

      <div className={styles.grid}>
        <Link href="/admin/posts" className={styles.card}>
          <div className={styles.cardIcon}>📝</div>
          <h3 className={styles.cardTitle}>Posts</h3>
          <p className={styles.cardDescription}>
            Manage your blog posts, create new content, and organize your articles.
          </p>
        </Link>

        <div className={styles.card + ' ' + styles.cardDisabled}>
          <div className={styles.cardIcon}>👥</div>
          <h3 className={styles.cardTitle}>Users</h3>
          <p className={styles.cardDescription}>
            Coming soon: Manage user accounts and permissions.
          </p>
        </div>

        <div className={styles.card + ' ' + styles.cardDisabled}>
          <div className={styles.cardIcon}>💬</div>
          <h3 className={styles.cardTitle}>Comments</h3>
          <p className={styles.cardDescription}>
            Coming soon: Moderate and manage user comments.
          </p>
        </div>

        <div className={styles.card + ' ' + styles.cardDisabled}>
          <div className={styles.cardIcon}>⚙️</div>
          <h3 className={styles.cardTitle}>Settings</h3>
          <p className={styles.cardDescription}>
            Coming soon: Configure site settings and preferences.
          </p>
        </div>
      </div>
    </div>
  );
}