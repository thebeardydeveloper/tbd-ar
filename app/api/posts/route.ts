import { NextRequest, NextResponse } from 'next/server';
import { createPost, listPosts } from '@/src/posts/store';

export const runtime = 'nodejs';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const page = Number(searchParams.get('page') ?? '1');
    const limit = Number(searchParams.get('limit') ?? '50');
    const all = listPosts();
    const start = (page - 1) * limit;
    const data = all.slice(start, start + limit);
    return NextResponse.json({ data, page, limit, total: all.length });
  } catch (e: any) {
    console.error('GET /api/posts error', e);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const post = createPost(body);
    return NextResponse.json({ data: post }, { status: 201 });
  } catch (e: any) {
    console.error('POST /api/posts error', e);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
