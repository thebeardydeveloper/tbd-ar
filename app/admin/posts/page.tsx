'use client';
import React, { useEffect, useMemo, useState } from 'react';
import PostEditor from '@/components/PostEditor/PostEditor';
import { useI18n } from '@/i18n/translator';
import { getPostTypeOptions, getPostTypeLabel, PostType } from '@/src/posts/types';
import styles from './posts.module.scss';

type Locale = 'es' | 'en';

type Post = {
  id: string;
  slug: string;
  title: Record<Locale, string>;
  content: Record<Locale, any>;
  status: 'draft' | 'published';
  type: PostType;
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

export default function AdminPostsPage() {
  const { locale, t } = useI18n();
  const [posts, setPosts] = useState<Post[]>([]);
  const [selected, setSelected] = useState<Post | null>(null);
  const [title, setTitle] = useState('');
  const [status, setStatus] = useState<'draft'|'published'>('draft');
  const [postType, setPostType] = useState<PostType>('tutorial');
  const [doc, setDoc] = useState<any>({ type: 'doc', content: [] });
  const [comments, setComments] = useState<Comment[]>([]);
  const [newComment, setNewComment] = useState('');
  const [showNewPost, setShowNewPost] = useState(false);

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
    const body = { title: { [locale]: title }, content: { [locale]: doc }, status, type: postType };
    const res = await fetch('/api/posts', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    const json = await res.json();
    if (res.ok) {
      setPosts(p => [json.data, ...p]);
      setTitle('');
      setDoc({ type: 'doc', content: [] });
      setStatus('draft');
      setPostType('tutorial');
      setShowNewPost(false);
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
    <div className={styles.postsPage}>
      <div className={styles.header}>
        <h1 className={styles.title}>Posts Management</h1>
        <button
          onClick={() => setShowNewPost(!showNewPost)}
          className={styles.newPostButton}
        >
          {showNewPost ? 'Cancel' : '+ New Post'}
        </button>
      </div>

      <div className={styles.layout}>
        <div className={styles.sidebar}>
          {showNewPost && (
            <div className={styles.newPostForm}>
              <h3 className={styles.formTitle}>Create New Post ({locale})</h3>
              <input
                value={title}
                onChange={(e)=> setTitle(e.target.value)}
                placeholder="Title"
                className={styles.input}
              />
              <div className={styles.statusSelect}>
                <label>Status: </label>
                <select value={status} onChange={(e)=> setStatus(e.target.value as any)} className={styles.select}>
                  <option value="draft">Draft</option>
                  <option value="published">Published</option>
                </select>
              </div>
              <div className={styles.statusSelect}>
                <label>Type: </label>
                <select value={postType} onChange={(e)=> setPostType(e.target.value as PostType)} className={styles.select}>
                  {getPostTypeOptions(locale).map(option => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>
              <PostEditor value={doc} onChange={setDoc} />
              <button onClick={createPost} className={styles.createButton}>Create Post</button>
            </div>
          )}

          <h3 className={styles.sidebarTitle}>All Posts ({posts.length})</h3>
          <ul className={styles.postsList}>
            {posts.map(p => (
              <li key={p.id} className={`${styles.postItem} ${selected?.id === p.id ? styles.selected : ''}`}>
                <div className={styles.postInfo}>
                  <div className={styles.postTitle}>{p.title[locale] || '(no title)'}</div>
                  <div className={styles.postMeta}>
                    <span className={styles.status}>{p.status}</span>
                    <span className={styles.postType}>{getPostTypeLabel(p.type, locale)}</span>
                    <span className={styles.date}>{new Date(p.updatedAt).toLocaleDateString()}</span>
                  </div>
                </div>
                <div className={styles.postActions}>
                  <button onClick={()=> setSelected(p)} className={styles.actionButton}>Edit</button>
                  <button onClick={()=> deletePost(p)} className={styles.actionButton + ' ' + styles.deleteButton}>Delete</button>
                </div>
              </li>
            ))}
            {posts.length === 0 && (
              <li className={styles.emptyState}>No posts yet. Create your first post!</li>
            )}
          </ul>
        </div>

        <div className={styles.content}>
          {selected ? (
            <div className={styles.editForm}>
              <div className={styles.editHeader}>
                <h2 className={styles.editTitle}>Edit: {selectedTitle || '(no title)'} ({locale})</h2>
                <button
                  onClick={() => setSelected(null)}
                  className={styles.closeButton}
                >
                  ✕
                </button>
              </div>

              <input
                value={selected.title[locale] || ''}
                onChange={(e)=> setSelected({ ...selected, title: { ...selected.title, [locale]: e.target.value } })}
                placeholder={`Title (${locale})`}
                className={styles.input}
              />

              <div className={styles.statusSelect}>
                <label>Status: </label>
                <select
                  value={selected.status}
                  onChange={(e)=> setSelected({ ...selected, status: e.target.value as any })}
                  className={styles.select}
                >
                  <option value="draft">Draft</option>
                  <option value="published">Published</option>
                </select>
              </div>
              <div className={styles.statusSelect}>
                <label>Type: </label>
                <select
                  value={selected.type}
                  onChange={(e)=> setSelected({ ...selected, type: e.target.value as PostType })}
                  className={styles.select}
                >
                  {getPostTypeOptions(locale).map(option => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>

              <PostEditor
                value={selected.content[locale]}
                onChange={(doc)=> setSelected({ ...selected, content: { ...selected.content, [locale]: doc } })}
              />

              <button
                onClick={()=> selected && updatePost(selected)}
                className={styles.saveButton}
              >
                Save Changes
              </button>

              <div className={styles.commentsSection}>
                <h3 className={styles.commentsTitle}>Comments ({comments.length})</h3>

                <div className={styles.addComment}>
                  <input
                    value={newComment}
                    onChange={(e)=> setNewComment(e.target.value)}
                    placeholder="Add a comment..."
                    className={styles.input}
                  />
                  <button
                    onClick={()=> addComment(selected.id)}
                    className={styles.addCommentButton}
                  >
                    Add
                  </button>
                </div>

                <ul className={styles.commentsList}>
                  {comments.map(c => (
                    <li key={c.id} className={styles.comment}>
                      <div className={styles.commentContent}>
                        <div className={styles.commentMeta}>
                          <span className={styles.commentAuthor}>{c.author}</span>
                          <span className={styles.commentDate}>{new Date(c.createdAt).toLocaleString()}</span>
                        </div>
                        <div className={styles.commentBody}>{c.body}</div>
                      </div>
                      <button
                        onClick={async()=> {
                          const r = await fetch(`/api/posts/${selected!.id}/comments/${c.id}`, { method: 'DELETE' });
                          if(r.ok){ setComments(cs=> cs.filter(x=> x.id!==c.id)); }
                        }}
                        className={styles.actionButton + ' ' + styles.deleteButton}
                      >
                        Delete
                      </button>
                    </li>
                  ))}
                  {comments.length === 0 && (
                    <li className={styles.emptyState}>No comments yet.</li>
                  )}
                </ul>
              </div>
            </div>
          ) : (
            <div className={styles.emptyContent}>
              <div className={styles.emptyIcon}>📝</div>
              <h3>Select a post to edit</h3>
              <p>Choose a post from the sidebar to start editing, or create a new post.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}