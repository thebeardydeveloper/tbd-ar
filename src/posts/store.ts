import { randomUUID } from 'node:crypto';
import { getDb } from '@/src/db';

export type Locale = 'es' | 'en';
export type TipTapDoc = any; // keep generic JSON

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

export function listPosts(): Post[] {
  const db = getDb();
  const rows = db.prepare(`SELECT * FROM posts ORDER BY createdAt DESC`).all();
  return rows.map(rowToPost);
}

export function getPost(id: string): Post | undefined {
  const db = getDb();
  const row = db.prepare(`SELECT * FROM posts WHERE id = ?`).get(id);
  return row ? rowToPost(row) : undefined;
}

export function createPost(input: Partial<Post> & { id?: string; title?: Partial<Record<Locale,string>>; content?: Partial<Record<Locale,TipTapDoc>>; slug?: string; status?: 'draft' | 'published'; type?: PostType; coverImageUrl?: string; }): Post {
  const db = getDb();
  const id = input.id || randomUUID();
  const now = new Date().toISOString();
  const slug = (input.slug ?? id).toLowerCase();
  const title_es = (input.title?.es ?? '') as string;
  const title_en = (input.title?.en ?? '') as string;
  const content_es = JSON.stringify(input.content?.es ?? { type: 'doc', content: [] });
  const content_en = JSON.stringify(input.content?.en ?? { type: 'doc', content: [] });
  const status = input.status ?? 'draft';
  const type = input.type ?? 'tutorial';
  const coverImageUrl = input.coverImageUrl ?? null;
  db.prepare(`INSERT INTO posts (id, slug, title_es, title_en, content_es, content_en, status, type, coverImageUrl, createdAt, updatedAt) VALUES (?,?,?,?,?,?,?,?,?,?,?)`)
    .run(id, slug, title_es, title_en, content_es, content_en, status, type, coverImageUrl, now, now);
  return getPost(id)!;
}

export function updatePost(id: string, input: Partial<Post>): Post | undefined {
  const db = getDb();
  const existing = getPost(id);
  if (!existing) return undefined;
  const merged = {
    ...existing,
    ...input,
    title: { ...existing.title, ...(input.title as any) },
    content: { ...existing.content, ...(input.content as any) },
  } as Post;
  const title_es = merged.title.es || '';
  const title_en = merged.title.en || '';
  const content_es = JSON.stringify(merged.content.es ?? { type: 'doc', content: [] });
  const content_en = JSON.stringify(merged.content.en ?? { type: 'doc', content: [] });
  const status = merged.status;
  const type = merged.type ?? 'tutorial';
  const coverImageUrl = merged.coverImageUrl ?? null;
  const now = new Date().toISOString();
  getDb()
    .prepare(`UPDATE posts SET slug = ?, title_es = ?, title_en = ?, content_es = ?, content_en = ?, status = ?, type = ?, coverImageUrl = ?, updatedAt = ? WHERE id = ?`)
    .run(merged.slug, title_es, title_en, content_es, content_en, status, type, coverImageUrl, now, id);
  return getPost(id)!;
}

export function deletePost(id: string): boolean {
  const db = getDb();
  const info = db.prepare(`DELETE FROM posts WHERE id = ?`).run(id);
  return info.changes > 0;
}

function rowToPost(row: any): Post {
  return {
    id: row.id,
    slug: row.slug,
    title: { es: row.title_es, en: row.title_en },
    content: {
      es: JSON.parse(row.content_es || '{}'),
      en: JSON.parse(row.content_en || '{}'),
    },
    status: row.status,
    type: row.type || 'tutorial',
    coverImageUrl: row.coverImageUrl || undefined,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}
