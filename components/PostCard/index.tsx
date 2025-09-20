'use client';
import React from 'react';
import { useI18n } from '@/i18n/translator';
import { getPostTypeLabel } from '@/src/posts/types';

export type Locale = 'es' | 'en';
export type TipTapDoc = any;
export type PostType = 'tutorial' | 'entrevista' | 'noticias' | 'opinion';
export type Post = {
  id: string;
  slug: string;
  title: Record<Locale, string>;
  content: Record<Locale, TipTapDoc>;
  status: 'draft' | 'published';
  type: PostType;
  createdAt: string;
  updatedAt: string;
  coverImageUrl?: string;
};

export default function PostCard({ post }: { post: Post }) {
  const { locale } = useI18n();
  const title = post.title[locale] || '(no title)';
  const date = new Date(post.createdAt);
  const typeLabel = getPostTypeLabel(post.type, locale);

  return (
    <article style={{
      border: '1px solid #e5e7eb',
      borderRadius: 8,
      padding: 16,
      background: '#fff',
      display: 'flex',
      flexDirection: 'column',
      gap: 8,
    }}>
      <header style={{display: 'flex', alignItems: 'center', gap: 12}}>
        {post.coverImageUrl && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={post.coverImageUrl} alt="cover" style={{ width: 64, height: 64, objectFit: 'cover', borderRadius: 6 }} />
        )}
        <div style={{ flex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
            <span style={{
              background: '#aecc12',
              color: '#fff',
              padding: '2px 8px',
              borderRadius: 4,
              fontSize: 12,
              fontWeight: 'bold',
              textTransform: 'uppercase'
            }}>
              {typeLabel}
            </span>
          </div>
          <h3 style={{ margin: 0 }}>{title}</h3>
          <small style={{ color: '#6b7280' }}>{date.toLocaleDateString()}</small>
        </div>
      </header>
      {/* Content preview could be added by rendering TipTap JSON; keeping minimal for now */}
    </article>
  );
}
