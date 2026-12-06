import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!);

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const start = searchParams.get('start');
  const end = searchParams.get('end');

  let query = supabase.from('inflow_logs').select('*').order('timestamp', { ascending: false });
  
  if (start) query = query.gte('timestamp', `${start}T00:00:00`);
  if (end) query = query.lte('timestamp', `${end}T23:59:59`);

  const { data, error } = await query;
  if (error) return NextResponse.json({ success: false, message: error.message });

  return NextResponse.json({ success: true, logs: data });
}
