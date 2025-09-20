'use client';

import React, { useEffect, useState } from 'react';
import styles from './InstagramFeed.module.scss';

interface InstagramPost {
  id: string;
  media_url: string;
  media_type: 'IMAGE' | 'VIDEO' | 'CAROUSEL_ALBUM';
  permalink: string;
  caption?: string;
}

interface InstagramFeedProps {
  username?: string;
}

export default function InstagramFeed({ username }: InstagramFeedProps) {
  const [posts, setPosts] = useState<InstagramPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Mock data for demonstration
    // In a real implementation, you would fetch from Instagram API
    const mockPosts: InstagramPost[] = Array.from({ length: 6 }, (_, i) => ({
      id: `post-${i + 1}`,
      media_url: `https://picsum.photos/300/300?random=${i + 1}`,
      media_type: 'IMAGE',
      permalink: `https://instagram.com/p/mock-${i + 1}`,
      caption: `Sample post ${i + 1}`
    }));

    // Simulate API delay
    setTimeout(() => {
      setPosts(mockPosts);
      setLoading(false);
    }, 1000);
  }, [username]);

  if (loading) {
    return (
      <div className={styles.loading}>
        <div className={styles.loadingText}>Loading Instagram posts...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={styles.error}>
        <div className={styles.errorText}>Failed to load Instagram posts</div>
      </div>
    );
  }

  return (
    <div className={styles.instagramFeed}>
      <div className={styles.grid}>
        {posts.map((post) => (
          <a
            key={post.id}
            href={post.permalink}
            target="_blank"
            rel="noopener noreferrer"
            className={styles.postLink}
          >
            <div className={styles.post}>
              <img
                src={post.media_url}
                alt={post.caption || 'Instagram post'}
                className={styles.postImage}
              />
              <div className={styles.overlay}>
                <span className={styles.viewIcon}>👁</span>
              </div>
            </div>
          </a>
        ))}
      </div>
    </div>
  );
}