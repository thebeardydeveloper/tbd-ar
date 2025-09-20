'use client';

import React, { useEffect, useState } from 'react';
import Sidebar from '../components/Sidebar/index';
import Content from '../components/Content/index';
import LanguageSwitcher from '../components/LanguageSwitcher/index';
import { useI18n } from '@/i18n/translator';
import styles from './page.module.scss';
import PostCard, { Post } from '@/components/PostCard/index';
import Logo from "@/components/Logo";
import SideBlock from "@/components/SideBlock";
import InstagramFeed from "@/components/InstagramFeed";

export default function Page() {
  const { t } = useI18n();
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const res = await fetch('/api/posts');
        const json = await res.json().catch(() => ({ data: [] }));
        const all: Post[] = json.data || [];
        const published = all.filter(p => p.status === 'published');
        if (mounted) setPosts(published);
      } catch {
        if (mounted) setPosts([]);
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => { mounted = false; };
  }, []);

  return (<>
    <main className={styles.main}>
      <div className={styles.container}>
        <div className={styles.sidebarWrapper}>
          <Logo image={`logo-w.png`} altText={`The Beardy Developer`} />
          <Sidebar />
          <SideBlock name={`Youtube`}>
            Test
          </SideBlock>
          <SideBlock name={`Instagram`}>
            <InstagramFeed username="thebeardy.developer" />
          </SideBlock>
        </div>
        <div className={styles.content}>
          <Content>
            <LanguageSwitcher />
          </Content>

          <Content>
            <h1 className={styles.contentTitle}>{t('content.title')}</h1>
            <p>{t('content.p1')}</p>
            <p>
              {t('content.p2')}
            </p>
          </Content>

          <Content>
            <h2 style={{ marginTop: 0 }}>{t('posts.title') || 'Posts'}</h2>
            {loading && <div>Loading…</div>}
            {!loading && posts.length === 0 && (
              <div style={{ color: '#6b7280' }}>{t('posts.empty') || 'No published posts yet.'}</div>
            )}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: 12 }}>
              {posts.map(post => (
                <PostCard key={post.id} post={post} />
              ))}
            </div>
          </Content>
        </div>

      </div>
    </main>
  </>
  );
}
