'use client';
import React, { useEffect, useState } from 'react';
import { useI18n } from '@/i18n/translator';
import PostEditor from '@/components/PostEditor/PostEditor';

type Post = {
  id: string;
  slug: string;
  title: Record<'es'|'en', string>;
  content: Record<'es'|'en', any>;
  status: 'draft' | 'published';
};

export default function PostsPage() {
  const { t, locale } = useI18n();
  const [posts, setPosts] = useState<Post[]>([]);
  const [title, setTitle] = useState('');
  const [doc, setDoc] = useState<any>({ type: 'doc', content: [] });

  useEffect(() => {
    fetch('/api/posts').then(r => r.json()).then(({ data }) => setPosts(data));
  }, []);

  async function create() {
    const body = {
      title: { [locale]: title },
      content: { [locale]: doc },
      status: 'draft' as const,
    };
    const res = await fetch('/api/posts', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    const json = await res.json();
    if (res.ok) {
      setPosts(p => [json.data, ...p]);
      setTitle('');
      setDoc({ type: 'doc', content: [] });
    } else {
      alert(json.error || 'Error');
    }
  }

  return (
    <div style={{ padding: 16 }}>
      <h1>{t('posts.title') || 'Posts'}</h1>

      <section style={{ marginBottom: 24 }}>
        <h2>{t('posts.create') || 'Create Post'} ({locale})</h2>
        <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder={t('posts.title.placeholder') || 'Title'} style={{ width: '100%', padding: 8, marginBottom: 8 }} />
        <PostEditor value={doc} onChange={setDoc} />
        <div style={{ marginTop: 8 }}>
          <button onClick={create}>{t('posts.save') || 'Save'}</button>
        </div>
      </section>

      <section>
        <h2>{t('posts.list') || 'List'}</h2>
        <ul>
          {posts.map(p => (
            <li key={p.id} style={{ marginBottom: 12 }}>
              <b>{p.title[locale] || '(no title)'}</b> — <small>{p.status}</small>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
