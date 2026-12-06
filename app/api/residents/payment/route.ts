import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!);

export async function POST(req: Request) {
  const payload = await req.json();
  const timestamp = new Date().toISOString();

  // 1. Update Resident
  const { error: resErr } = await supabase.from('residents').update({
    resident_id: payload.updatedResidentId,
    resident_name: payload.updatedResidentName,
    last_pay_date: payload.paymentDate,
    last_amount_paid: payload.amountPaid,
    paid_till: payload.paidTillStatus,
    remarks: payload.remarks
  }).eq('id', payload.rowIndex);

  if (resErr) return NextResponse.json({ success: false, message: resErr.message });

  // 2. Insert Audit Log
  await supabase.from('payment_audit_logs').insert({
    timestamp,
    house_code: payload.streetName || payload.line,
    resident_name: payload.updatedResidentName,
    payment_date: payload.paymentDate,
    amount_paid: payload.amountPaid,
    paid_till_status: payload.paidTillStatus,
    logging_operator: payload.operatorName,
    operator_role: payload.operatorRole,
    remarks: payload.remarks
  });

  // 3. Insert Inflow Log
  await supabase.from('inflow_logs').insert({
    timestamp,
    officer_name: payload.operatorName,
    position: payload.operatorRole,
    line: payload.line,
    resident_id: payload.updatedResidentId,
    resident_name: payload.updatedResidentName,
    street_name: payload.streetName,
    last_pay_date: payload.paymentDate,
    last_amount_paid: payload.amountPaid,
    paid_till: payload.paidTillStatus,
    duration: payload.paymentDate + " to " + payload.paidTillStatus,
    remarks: payload.remarks
  });

  return NextResponse.json({ success: true, message: "Payment recorded and profile updated!" });
}
