import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!);

export async function GET() {
  const { data } = await supabase.from('debtors_exceptions').select('resident_id');
  return NextResponse.json({ success: true, exceptions: data?.map(e => e.resident_id) || [] });
}

export async function POST(req: Request) {
  const { residentId, isExcepted } = await req.json();
  if (isExcepted) {
    await supabase.from('debtors_exceptions').delete().eq('resident_id', residentId);
  } else {
    await supabase.from('debtors_exceptions').insert({ resident_id: residentId });
  }
  return NextResponse.json({ success: true });
}
