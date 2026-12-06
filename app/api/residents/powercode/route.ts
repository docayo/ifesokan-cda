import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!);

export async function POST(req: Request) {
  const { id, powerCodes } = await req.json();
  const { error } = await supabase.from('residents').update({ power_codes: powerCodes }).eq('id', id);
  if (error) return NextResponse.json({ success: false, message: error.message });
  return NextResponse.json({ success: true });
}