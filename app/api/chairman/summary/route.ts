import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!);

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const start = searchParams.get('start') || new Date(new Date().getFullYear(), 0, 1).toISOString();
    const end = searchParams.get('end') || new Date().toISOString();

    // 1. Expected Calculation (approximate based on current residents)
    const { count: totalResidents } = await supabase.from('residents').select('*', { count: 'exact', head: true });
    const monthlyDue = 1300;
    const totalExpectedYearly = (totalResidents || 0) * monthlyDue * 12;

    // 2. Inflow (Received) within Date Range
    const { data: inflow } = await supabase.from('inflow_logs').select('last_amount_paid').gte('timestamp', start).lte('timestamp', end);
    const totalReceived = inflow?.reduce((sum, log) => sum + Number(log.last_amount_paid || 0), 0) || 0;

    // 3. Donations within Date Range
    const { data: donations } = await supabase.from('donations').select('amount').gte('date', start).lte('date', end);
    const totalDonations = donations?.reduce((sum, d) => sum + Number(d.amount || 0), 0) || 0;

    // 4. Expenses within Date Range
    const { data: expenses } = await supabase.from('expenses').select('amount').gte('date', start).lte('date', end);
    const totalExpenses = expenses?.reduce((sum, e) => sum + Number(e.amount || 0), 0) || 0;

    // 5. Connection Fees within Date Range
    const { data: connectionFees } = await supabase.from('residents').select('connection_fee_paid').gte('updated_at', start).lte('updated_at', end);
    const totalConnectionFees = connectionFees?.reduce((sum, r) => sum + Number(r.connection_fee_paid || 0), 0) || 0;

    const balance = (totalReceived + totalDonations + totalConnectionFees) - totalExpenses;

    return NextResponse.json({
      success: true,
      summary: {
        totalExpected: totalExpectedYearly,
        totalReceived,
        totalDonations,
        totalConnectionFees,
        totalExpenses,
        balance
      }
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, message: error.message });
  }
}