import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!);

export async function DELETE(req: Request) {
  const { searchParams } = new URL(req.url);
  const table = searchParams.get('table');
  const id = searchParams.get('id');

  if (!table || !id) return NextResponse.json({ success: false, message: "Missing table or id." });
  
  // Security: Only allow deleting from specific tables
  const allowedTables = ['payment_audit_logs', 'inflow_logs', 'donations', 'expenses'];
  if (!allowedTables.includes(table)) return NextResponse.json({ success: false, message: "Invalid table." });

  const { error } = await supabase.from(table).delete().eq('id', id);
  
  if (error) return NextResponse.json({ success: false, message: error.message });
  return NextResponse.json({ success: true, message: "Record permanently deleted." });
}
