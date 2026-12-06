import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!);

export async function GET() {
  const { data } = await supabase.from('settings').select('*');
  return NextResponse.json({ success: true, settings: data });
}

export async function POST(req: Request) {
  const body = await req.json();
  for (const [key, value] of Object.entries(body)) {
    await supabase.from('settings').upsert({ key, value: String(value) });
  }
  return NextResponse.json({ success: true, message: "Settings saved." });
}
