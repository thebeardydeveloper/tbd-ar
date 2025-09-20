import { randomUUID } from 'node:crypto';
import { getDb } from '@/src/db';

export type User = {
  id: string;
  username: string;
  password: string;
  createdAt: string;
};

export function getUserByUsername(username: string): User | undefined {
  const db = getDb();
  const row = db.prepare(`SELECT * FROM users WHERE username = ?`).get(username);
  return row ? rowToUser(row) : undefined;
}

export function createUser(username: string, password: string): User {
  const db = getDb();
  const id = randomUUID();
  const now = new Date().toISOString();
  db.prepare(`INSERT INTO users (id, username, password, createdAt) VALUES (?,?,?,?)`)
    .run(id, username, password, now);
  return { id, username, password, createdAt: now };
}

function rowToUser(row: any): User {
  return {
    id: row.id,
    username: row.username,
    password: row.password,
    createdAt: row.createdAt,
  };
}