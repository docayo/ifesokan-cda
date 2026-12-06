import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!);

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const type = searchParams.get('type'); // 'donation' or 'expense'

  if (type === 'donation') {
    const { data } = await supabase.from('donations').select('*').order('date', { ascending: false });
    return NextResponse.json({ success: true, data });
  } else {
    const { data } = await supabase.from('expenses').select('*').order('date', { ascending: false });
    return NextResponse.json({ success: true, data });
  }
}

export async function POST(req: Request) {
  const body = await req.json();
  if (body.type === 'donation') {
    await supabase.from('donations').insert({
      date: body.date, amount: body.amount, details: body.details, giver: body.giver, logged_by: body.logged_by
    });
  } else {
    await supabase.from('expenses').insert({
      date: body.date, purpose: body.purpose, amount: body.amount, receiver: body.receiver, account_number: body.account_number, logged_by: body.logged_by
    });
  }
  return NextResponse.json({ success: true, message: "Record saved!" });
}
