import { NextRequest, NextResponse } from 'next/server';
import { getPost, updatePost, deletePost, createPost } from '@/src/posts/store';

export const runtime = 'nodejs';

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const post = getPost(params.id);
    if (!post) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    return NextResponse.json({ data: post });
  } catch (e: any) {
    console.error('GET /api/posts/[id] error', e);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const body = await req.json();

    // Try update first
    let post = updatePost(params.id, body);

    // If not found (e.g., dev hot-reload reset the in-memory store), upsert by creating it
    if (!post) {
      const { title, content, status, slug, coverImageUrl } = body || {};
      // Upsert: create a new post reusing the requested id
      post = createPost({ id: params.id, title, content, status, slug: slug || params.id, coverImageUrl });
    }

    return NextResponse.json({ data: post });
  } catch (e: any) {
    console.error('PUT /api/posts/[id] error', e);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const ok = deletePost(params.id);
    if (!ok) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    return NextResponse.json({ success: true });
  } catch (e: any) {
    console.error('DELETE /api/posts/[id] error', e);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
