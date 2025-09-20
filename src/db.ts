import path from 'node:path';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';

// We try to use better-sqlite3 if available. If the native binding is missing,
// we fall back to a minimal JSON file store to keep the app functional.
// This avoids crashes on environments where native addons cannot build.

// Types for the minimal API we use from better-sqlite3
type BetterSqliteDb = {
  pragma: (cmd: string) => void;
  prepare: (sql: string) => any;
  exec: (sql: string) => void;
};

let db: BetterSqliteDb | null = null;
let useJsonFallback = false;

const dataDir = path.join(process.cwd(), 'data');
const sqliteFile = path.join(dataDir, 'app.sqlite');
const jsonFile = path.join(dataDir, 'app.json');

function ensureDataDir() {
  if (!existsSync(dataDir)) mkdirSync(dataDir, { recursive: true });
}

function initSqlite(): BetterSqliteDb {
  // dynamic require to allow try/catch without bundler hoisting
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  const Database = require('better-sqlite3');
  const instance: BetterSqliteDb = new Database(sqliteFile);
  instance.pragma('journal_mode = WAL');
  instance.exec(`
    CREATE TABLE IF NOT EXISTS posts (
      id TEXT PRIMARY KEY,
      slug TEXT NOT NULL UNIQUE,
      title_es TEXT NOT NULL DEFAULT '',
      title_en TEXT NOT NULL DEFAULT '',
      content_es TEXT NOT NULL DEFAULT '{}',
      content_en TEXT NOT NULL DEFAULT '{}',
      status TEXT NOT NULL DEFAULT 'draft',
      type TEXT NOT NULL DEFAULT 'tutorial',
      coverImageUrl TEXT,
      createdAt TEXT NOT NULL,
      updatedAt TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS comments (
      id TEXT PRIMARY KEY,
      postId TEXT NOT NULL,
      author TEXT NOT NULL,
      body TEXT NOT NULL,
      createdAt TEXT NOT NULL,
      FOREIGN KEY(postId) REFERENCES posts(id) ON DELETE CASCADE
    );
    CREATE INDEX IF NOT EXISTS idx_comments_postId ON comments(postId);

    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      username TEXT NOT NULL UNIQUE,
      password TEXT NOT NULL,
      createdAt TEXT NOT NULL
    );
  `);
  return instance;
}

// Extremely small JSON store to emulate what our store.ts expects via getDb().
// We implement a tiny subset of the API: prepare(sql).all/get/run and exec(no-op).
function initJsonStore(): BetterSqliteDb {
  type Row = any;
  type State = {
    posts: Row[];
    comments: Row[];
    users: Row[];
  };
  ensureDataDir();
  let state: State;
  try {
    const raw = readFileSync(jsonFile, 'utf8');
    state = JSON.parse(raw);
  } catch {
    state = { posts: [], comments: [], users: [] };
    writeFileSync(jsonFile, JSON.stringify(state, null, 2));
  }
  function persist() {
    writeFileSync(jsonFile, JSON.stringify(state, null, 2));
  }
  function parseParams(sql: string, params: any[]) {
    return { sql, params };
  }
  const adapter: BetterSqliteDb = {
    pragma: () => {},
    exec: () => {},
    prepare(sqlText: string) {
      const allImpl = (...args: any[]) => {
        const parsed = parseParams(sqlText, args);
        const s = parsed.sql;
        if (s.startsWith('SELECT * FROM posts ORDER BY')) {
          return [...state.posts].sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
        }
        if (s.startsWith('SELECT * FROM posts WHERE id =')) {
          const id = args[0];
          const row = state.posts.find(p => p.id === id) || undefined;
          // better-sqlite3 get() returns undefined when not found
          return row ? [row] : [];
        }
        if (s.startsWith('SELECT * FROM comments WHERE postId =')) {
          const postId = args[0];
          return state.comments.filter(c => c.postId === postId).sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
        }
        return [];
      };
      const getImpl = (...args: any[]) => {
        const parsed = parseParams(sqlText, args);
        const s = parsed.sql;

        // Handle user queries specifically
        if (s.startsWith('SELECT * FROM users WHERE username =')) {
          const username = args[0];
          const user = state.users.find(u => u.username === username);
          return user || undefined;
        }

        // Fall back to original logic for other queries
        const res = allImpl(...args);
        return Array.isArray(res) ? res[0] : res;
      };
      const runImpl = (...args: any[]) => {
        const s = sqlText;
        if (s.startsWith('INSERT INTO posts')) {
          const [id, slug, title_es, title_en, content_es, content_en, status, type, coverImageUrl, createdAt, updatedAt] = args;
          state.posts.push({ id, slug, title_es, title_en, content_es, content_en, status, type, coverImageUrl, createdAt, updatedAt });
          persist();
          return { changes: 1 };
        }
        if (s.startsWith('UPDATE posts SET')) {
          const [slug, title_es, title_en, content_es, content_en, status, type, coverImageUrl, updatedAt, id] = args;
          const idx = state.posts.findIndex(p => p.id === id);
          if (idx >= 0) {
            state.posts[idx] = { ...state.posts[idx], slug, title_es, title_en, content_es, content_en, status, type, coverImageUrl, updatedAt };
            persist();
            return { changes: 1 };
          }
          return { changes: 0 };
        }
        if (s.startsWith('DELETE FROM posts WHERE id =')) {
          const id = args[0];
          const before = state.posts.length;
          state.posts = state.posts.filter(p => p.id !== id);
          // cascade delete comments
          state.comments = state.comments.filter(c => c.postId !== id);
          persist();
          return { changes: before - state.posts.length };
        }
        if (s.startsWith('INSERT INTO comments')) {
          const [id, postId, author, body, createdAt] = args;
          state.comments.push({ id, postId, author, body, createdAt });
          persist();
          return { changes: 1 };
        }
        if (s.startsWith('DELETE FROM comments WHERE id =')) {
          const id = args[0];
          const before = state.comments.length;
          state.comments = state.comments.filter(c => c.id !== id);
          persist();
          return { changes: before - state.comments.length };
        }
        if (s.startsWith('INSERT INTO users')) {
          const [id, username, password, createdAt] = args;
          state.users.push({ id, username, password, createdAt });
          persist();
          return { changes: 1 };
        }
        if (s.startsWith('SELECT * FROM users WHERE username =')) {
          const username = args[0];
          const user = state.users.find(u => u.username === username);
          return user ? [user] : [];
        }
        return { changes: 0 };
      };
      return {
        all: allImpl,
        get: getImpl,
        run: runImpl,
      };
    },
  };
  return adapter;
}

export function getDb(): BetterSqliteDb {
  if (db) return db;
  ensureDataDir();
  try {
    db = initSqlite();
  } catch (e: any) {
    useJsonFallback = true;
    console.warn('[db] better-sqlite3 unavailable, falling back to JSON store. Reason:', e?.message || e);
    db = initJsonStore();
  }
  return db!;
}
