import { NextResponse } from 'next/server';
import { generateServerRiddle } from '../../../services/geminiServer';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const code = searchParams.get('code');

  if (!code) {
    return NextResponse.json({ error: 'code is required' }, { status: 400 });
  }

  const riddle = await generateServerRiddle(code);
  return NextResponse.json({ riddle });
}
