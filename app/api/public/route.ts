import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

// Force this route to always be dynamic and never cached
export const dynamic = 'force-dynamic';
export const revalidate = 0;

const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!);

export async function GET() {
  // Get settings
  const { data: settings } = await supabase.from('settings').select('*');
  const isPublished = settings?.find(s => s.key === 'publish_debtors')?.value === 'true';
  const dueDateStr = settings?.find(s => s.key === 'due_date')?.value || '2026-12-31';
  const monthlyDue = parseInt(settings?.find(s => s.key === 'monthly_due')?.value || '1300');

  if (!isPublished) {
    return NextResponse.json({ success: false, message: "List is currently not published." }, {
      headers: { 'Cache-Control': 'no-store, max-age=0' }
    });
  }

  // Get Exceptions
  const { data: exceptions } = await supabase.from('debtors_exceptions').select('resident_id');
  const exceptionIds = exceptions?.map(e => e.resident_id) || [];

  // Get Residents (excluding exceptions)
  let query = supabase.from('residents').select('*');
  if (exceptionIds.length > 0) {
     query = query.not('id', 'in', `(${exceptionIds.join(',')})`);
  }
  
  const { data: residents } = await query;
  if (!residents) {
    return NextResponse.json({ success: true, debtors: [] }, {
      headers: { 'Cache-Control': 'no-store, max-age=0' }
    });
  }

  const monthMap: Record<string, number> = { "JAN": 1, "FEB": 2, "MAR": 3, "APR": 4, "MAY": 5, "JUN": 6, "JUL": 7, "AUG": 8, "SEP": 9, "OCT": 10, "NOV": 11, "DEC": 12 };
  const targetDate = new Date(dueDateStr);
  const targetMonth = targetDate.getMonth() + 1;
  const targetYear = targetDate.getFullYear();

  const debtors = residents.map(r => {
    let status = r.paid_till || '';
    let startMonth = 12; let startYear = 2024;

    if (status && status.toUpperCase() !== 'N/A' && status.toUpperCase() !== 'NONE') {
      const parts = status.split(/[\s,\-\/]+/).filter(Boolean);
      const m = monthMap[(parts[0] || '').toUpperCase()] || 12;
      const y = parseInt(parts[1] || '2024');
      if (m && y) { startMonth = m; startYear = y; }
    }

    const monthsOwed = ((targetYear - startYear) * 12) + (targetMonth - startMonth);
    
    if (monthsOwed > 0) {
      return {
        street: r.street_name,
        houseNo: r.house_number || r.resident_id,
        houseName: r.house_name || r.resident_name,
        paidTill: r.paid_till || 'N/A',
        dueDate: dueDateStr,
        monthsExpected: monthsOwed,
        amountExpected: monthsOwed * monthlyDue
      };
    }
    return null;
  }).filter(Boolean);

  // Return with strict no-cache headers so Vercel and browsers always fetch fresh
  return NextResponse.json({ success: true, debtors }, {
    headers: { 
      'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
      'Pragma': 'no-cache',
      'Expires': '0'
    }
  });
}