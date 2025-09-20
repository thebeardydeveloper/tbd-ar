import { NextRequest, NextResponse } from 'next/server';
import { deleteComment } from '@/src/comments/store';

export const runtime = 'nodejs';

export async function DELETE(_req: NextRequest, { params }: { params: { id: string; commentId: string } }) {
  try {
    const ok = deleteComment(params.commentId);
    if (!ok) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    return NextResponse.json({ success: true });
  } catch (e: any) {
    console.error('DELETE /api/posts/[id]/comments/[commentId] error', e);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
