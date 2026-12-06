import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!);

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const q = searchParams.get('q')?.toLowerCase() || '';

  const { data, error } = await supabase.from('residents').select('*');
  if (error) return NextResponse.json({ success: false, message: error.message });

  const filtered = data.filter(r => 
    !q || `${r.resident_id} ${r.resident_name} ${r.line} ${r.street_name}`.toLowerCase().includes(q)
  );

  return NextResponse.json({
    success: true,
    residents: filtered.map(r => ({
      id: r.id,
      rowIndex: r.id, 
      line: r.line,
      residentId: r.resident_id,
      residentName: r.resident_name,
      streetName: r.street_name,
      houseNumber: r.house_number || r.resident_id, 
      houseName: r.house_name || r.resident_name,
      lastPayDate: r.last_pay_date,
      lastAmountPaid: r.last_amount_paid,
      paidTill: r.paid_till,
      remarks: r.remarks,
      powerCodes: r.power_codes || [] 
    }))
  });
}