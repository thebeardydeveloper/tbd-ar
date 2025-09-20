import { randomUUID } from 'node:crypto';
import { getDb } from '@/src/db';

export type Comment = {
  id: string;
  postId: string;
  author: string;
  body: string;
  createdAt: string;
};

export function listComments(postId: string): Comment[] {
  const db = getDb();
  const rows = db.prepare(`SELECT * FROM comments WHERE postId = ? ORDER BY createdAt DESC`).all(postId);
  return rows.map((r: any) => ({ id: r.id, postId: r.postId, author: r.author, body: r.body, createdAt: r.createdAt }));
}

export function addComment(input: { postId: string; author: string; body: string; }): Comment {
  const db = getDb();
  const now = new Date().toISOString();
  const id = randomUUID();
  const author = input.author || 'Anonymous';
  db.prepare(`INSERT INTO comments (id, postId, author, body, createdAt) VALUES (?,?,?,?,?)`).run(id, input.postId, author, input.body, now);
  return { id, postId: input.postId, author, body: input.body, createdAt: now };
}

export function deleteComment(id: string): boolean {
  const db = getDb();
  const info = db.prepare(`DELETE FROM comments WHERE id = ?`).run(id);
  return info.changes > 0;
}
