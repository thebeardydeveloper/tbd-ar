import { NextRequest, NextResponse } from 'next/server';
import { listComments, addComment } from '@/src/comments/store';

export const runtime = 'nodejs';

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const data = listComments(params.id);
    return NextResponse.json({ data });
  } catch (e: any) {
    console.error('GET /api/posts/[id]/comments error', e);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const body = await req.json();
    const created = addComment({ postId: params.id, author: body.author || 'Anonymous', body: String(body.body || '') });
    return NextResponse.json({ data: created }, { status: 201 });
  } catch (e: any) {
    console.error('POST /api/posts/[id]/comments error', e);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
