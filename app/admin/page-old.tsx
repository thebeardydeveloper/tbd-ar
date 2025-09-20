'use client';
import React, { useEffect, useMemo, useState } from 'react';
import PostEditor from '@/components/PostEditor/PostEditor';
import { useI18n } from '@/i18n/translator';

type Locale = 'es' | 'en';

type Post = {
  id: string;
  slug: string;
  title: Record<Locale, string>;
  content: Record<Locale, any>;
  status: 'draft' | 'published';
  createdAt: string;
  updatedAt: string;
};

type Comment = {
  id: string;
  postId: string;
  author: string;
  body: string;
  createdAt: string;
}

export default function AdminPage() {
  const { locale, t } = useI18n();
  const [posts, setPosts] = useState<Post[]>([]);
  const [selected, setSelected] = useState<Post | null>(null);
  const [title, setTitle] = useState('');
  const [status, setStatus] = useState<'draft'|'published'>('draft');
  const [doc, setDoc] = useState<any>({ type: 'doc', content: [] });
  const [comments, setComments] = useState<Comment[]>([]);
  const [newComment, setNewComment] = useState('');

  async function loadPosts() {
    try {
      const res = await fetch('/api/posts');
      if (!res.ok) {
        const msg = await res.text().catch(() => '');
        console.error('Failed to load posts', res.status, msg);
        return;
      }
      const json = await res.json().catch(() => null);
      if (!json || !json.data) {
        console.error('Invalid JSON from /api/posts');
        return;
      }
      setPosts(json.data);
    } catch (e) {
      console.error('Error loading posts', e);
    }
  }
  useEffect(() => { loadPosts(); }, []);

  useEffect(() => {
    if (!selected) return;
    fetch(`/api/posts/${selected.id}/comments`).then(r=>r.json()).then(({data})=> setComments(data));
  }, [selected?.id]);

  async function createPost() {
    const body = { title: { [locale]: title }, content: { [locale]: doc }, status };
    const res = await fetch('/api/posts', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    const json = await res.json();
    if (res.ok) {
      setPosts(p => [json.data, ...p]);
      setTitle('');
      setDoc({ type: 'doc', content: [] });
      setStatus('draft');
    } else alert(json.error || 'Error');
  }

  async function updatePost(post: Post) {
    const res = await fetch(`/api/posts/${post.id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(post) });
    const json = await res.json();
    if (res.ok) {
      setPosts(p => p.map(x => x.id === post.id ? json.data : x));
      setSelected(json.data);
    } else alert(json.error || 'Error');
  }

  async function deletePost(post: Post) {
    const ok = confirm('Delete this post?');
    if (!ok) return;
    const res = await fetch(`/api/posts/${post.id}`, { method: 'DELETE' });
    if (res.ok) {
      setPosts(p => p.filter(x => x.id !== post.id));
      if (selected?.id === post.id) setSelected(null);
    } else {
      const json = await res.json().catch(()=>({}));
      alert(json.error || 'Error');
    }
  }

  async function addComment(postId: string) {
    if (!newComment.trim()) return;
    const res = await fetch(`/api/posts/${postId}/comments`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ body: newComment }) });
    const json = await res.json();
    if (res.ok) {
      setComments(c => [json.data, ...c]);
      setNewComment('');
    } else alert(json.error || 'Error');
  }

  const selectedTitle = useMemo(()=> selected?.title?.[locale] ?? '', [selected, locale]);

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: 16, padding: 16 }}>
      <div>
        <h1>Admin / Posts</h1>
        <div style={{ marginBottom: 16, padding: 12, border: '1px solid #ddd', borderRadius: 8 }}>
          <h3>Create new post ({locale})</h3>
          <input value={title} onChange={(e)=> setTitle(e.target.value)} placeholder="Title" style={{ width: '100%', padding: 8, marginBottom: 8 }} />
          <div style={{ marginBottom: 8 }}>
            <label>Status: </label>
            <select value={status} onChange={(e)=> setStatus(e.target.value as any)}>
              <option value="draft">draft</option>
              <option value="published">published</option>
            </select>
          </div>
          <PostEditor value={doc} onChange={setDoc} />
          <button onClick={createPost} style={{ marginTop: 8 }}>Create</button>
        </div>

        <h3>Posts</h3>
        <ul style={{ listStyle: 'none', padding: 0 }}>
          {posts.map(p => (
            <li key={p.id} style={{ border: '1px solid #ddd', borderRadius: 8, padding: 10, marginBottom: 8, background: selected?.id===p.id?'#f7f7f7':'#fff' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <b>{p.title[locale] || '(no title)'}</b>
                  <div style={{ fontSize: 12, color: '#666' }}>{p.status} • {new Date(p.updatedAt).toLocaleString()}</div>
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button onClick={()=> setSelected(p)}>Edit</button>
                  <button onClick={()=> deletePost(p)}>Delete</button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>

      <div>
        {selected ? (
          <div>
            <h2>Edit: {selectedTitle || '(no title)'} ({locale})</h2>
            <input
              value={selected.title[locale] || ''}
              onChange={(e)=> setSelected({ ...selected, title: { ...selected.title, [locale]: e.target.value } })}
              placeholder={`Title (${locale})`}
              style={{ width: '100%', padding: 8, marginBottom: 8 }}
            />
            <div style={{ marginBottom: 8 }}>
              <label>Status: </label>
              <select value={selected.status} onChange={(e)=> setSelected({ ...selected, status: e.target.value as any })}>
                <option value="draft">draft</option>
                <option value="published">published</option>
              </select>
            </div>
            <PostEditor value={selected.content[locale]} onChange={(doc)=> setSelected({ ...selected, content: { ...selected.content, [locale]: doc } })} />
            <button onClick={()=> selected && updatePost(selected)} style={{ marginTop: 8 }}>Save changes</button>

            <div style={{ marginTop: 24 }}>
              <h3>Comments</h3>
              <div style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
                <input value={newComment} onChange={(e)=> setNewComment(e.target.value)} placeholder="Write a comment" style={{ flex: 1, padding: 8 }} />
                <button onClick={()=> addComment(selected.id)}>Add</button>
              </div>
              <ul style={{ listStyle: 'none', padding: 0 }}>
                {comments.map(c => (
                  <li key={c.id} style={{ borderBottom: '1px solid #eee', padding: '8px 0' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
                      <div>
                        <div style={{ fontSize: 12, color: '#666' }}>{c.author} • {new Date(c.createdAt).toLocaleString()}</div>
                        <div>{c.body}</div>
                      </div>
                      <button onClick={async()=>{ const r = await fetch(`/api/posts/${selected!.id}/comments/${c.id}`, { method: 'DELETE' }); if(r.ok){ setComments(cs=> cs.filter(x=> x.id!==c.id)); } }}>Delete</button>
                    </div>
                  </li>
                ))}
                {comments.length === 0 && <li style={{ color: '#666' }}>No comments yet.</li>}
              </ul>
            </div>
          </div>
        ) : (
          <div style={{ color: '#666', padding: 24 }}>Select a post to edit and view comments.</div>
        )}
      </div>
    </div>
  );
}
