import { NextResponse } from 'next/server';
import { getRecognizer } from '@/lib/ai/ingredient-recognition';

export const runtime = 'nodejs';
const MAX_BYTES = 10 * 1024 * 1024;
const ALLOWED = ['image/jpeg', 'image/png', 'image/webp'];

export async function POST(req: Request) {
  try {
    const form = await req.formData();
    const file = form.get('image');
    if (!(file instanceof File)) return NextResponse.json({ error: 'No image uploaded.' }, { status: 400 });
    if (!ALLOWED.includes(file.type)) return NextResponse.json({ error: 'Please upload a JPG, PNG or WEBP image.' }, { status: 415 });
    if (file.size > MAX_BYTES) return NextResponse.json({ error: 'Image is larger than 10 MB.' }, { status: 413 });
    const bytes = new Uint8Array(await file.arrayBuffer());
    const result = await getRecognizer().recognize({ bytes, mimeType: file.type, fileName: file.name, size: file.size });
    return NextResponse.json(result);
  } catch (e) {
    console.error('[recognize]', e);
    return NextResponse.json({ error: 'We could not analyze this image. Please try again.' }, { status: 500 });
  }
}

export async function GET() {
  const live = Boolean(process.env.OPENAI_API_KEY) && process.env.FRESHMIND_AI_MODE !== 'mock';
  return NextResponse.json({ provider: live ? 'openai' : 'mock' });
}
