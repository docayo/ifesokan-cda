import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!);

export async function POST(req: Request) {
  try {
    const payload = await req.json();
    const timestamp = new Date().toISOString();

    // 1. Insert the new resident
    const { data: newResident, error: resErr } = await supabase.from('residents').insert({
      line: payload.line,
      resident_id: payload.residentId,
      resident_name: payload.residentName,
      street_name: payload.streetName,
      house_number: payload.houseNumber || payload.residentId,
      house_name: payload.houseName || payload.residentName,
      last_pay_date: payload.paymentDate,
      last_amount_paid: payload.amountPaid,
      paid_till: payload.paidTillStatus,
      remarks: payload.remarks,
      connection_fee_paid: payload.connectionFee || 0,
      power_codes: payload.powerCodes || []
    }).select().single();

    if (resErr) throw new Error(resErr.message);

    // 2. Log the payment into Audit Logs
    await supabase.from('payment_audit_logs').insert({
      timestamp,
      house_code: payload.streetName,
      resident_name: payload.residentName,
      payment_date: payload.paymentDate,
      amount_paid: payload.amountPaid,
      paid_till_status: payload.paidTillStatus,
      logging_operator: payload.operatorName,
      operator_role: payload.operatorRole,
      remarks: "Connection Fee: " + payload.remarks
    });

    // 3. Log the payment into Inflow Logs
    await supabase.from('inflow_logs').insert({
      timestamp,
      officer_name: payload.operatorName,
      position: payload.operatorRole,
      line: payload.line,
      resident_id: payload.residentId,
      resident_name: payload.residentName,
      street_name: payload.streetName,
      last_pay_date: payload.paymentDate,
      last_amount_paid: payload.amountPaid,
      paid_till: payload.paidTillStatus,
      duration: payload.paymentDate + " to " + payload.paidTillStatus,
      remarks: "Connection Fee: " + payload.remarks
    });

    return NextResponse.json({ success: true, message: "Resident added and Connection Fee recorded!", resident: newResident });
  } catch (error: any) {
    return NextResponse.json({ success: false, message: error.message });
  }
}