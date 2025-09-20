import { NextRequest, NextResponse } from 'next/server';
import path from 'node:path';
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';

export const runtime = 'nodejs';

// Simple file upload that writes to /public/uploads and returns a URL
export async function POST(req: NextRequest) {
  try {
    const form = await req.formData();
    const file = form.get('file');
    if (!file || typeof file === 'string') {
      return NextResponse.json({ error: 'No file uploaded' }, { status: 400 });
    }

    const arrayBuffer = await (file as File).arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const uploadsDir = path.join(process.cwd(), 'public', 'uploads');
    if (!existsSync(uploadsDir)) mkdirSync(uploadsDir, { recursive: true });

    const safeName = (file as File).name.replace(/[^a-zA-Z0-9_.-]/g, '_');
    const ext = path.extname(safeName) || '.bin';
    const base = path.basename(safeName, ext);
    const stamp = Date.now();
    const fileName = `${base}-${stamp}${ext}`;
    const filePath = path.join(uploadsDir, fileName);

    writeFileSync(filePath, buffer);

    const url = `/uploads/${fileName}`;
    return NextResponse.json({ url });
  } catch (e: any) {
    console.error('POST /api/uploads error', e);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
