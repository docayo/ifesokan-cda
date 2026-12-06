import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!);

const monthMap: Record<string, number> = {
  "JAN": 1, "FEB": 2, "MAR": 3, "APR": 4, "MAY": 5, "JUN": 6,
  "JUL": 7, "AUG": 8, "SEP": 9, "OCT": 10, "NOV": 11, "DEC": 12,
  "JANUARY": 1, "FEBRUARY": 2, "MARCH": 3, "APRIL": 4, "JUNE": 6,
  "JULY": 7, "AUGUST": 8, "SEPTEMBER": 9, "OCTOBER": 10, "NOVEMBER": 11, "DECEMBER": 12
};

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const lineFilter = searchParams.get('line') || 'ALL';
  const cutMonth = searchParams.get('month') || 'DEC';
  const cutYear = parseInt(searchParams.get('year') || '2026');

  const targetMonth = monthMap[cutMonth.toUpperCase()];
  if (!targetMonth) return NextResponse.json({ success: false, message: "Invalid month." });

  const { data, error } = await supabase.from('residents').select('*');
  if (error) return NextResponse.json({ success: false, message: error.message });

  const records = data.filter(r => {
    // Line Filter
    if (lineFilter !== 'ALL') {
      const cleanLine = (r.line || '').replace(/[^A-Z0-9]/gi, '').toUpperCase();
      const cleanFilter = lineFilter.replace(/[^A-Z0-9]/gi, '').toUpperCase();
      if (cleanLine !== cleanFilter && cleanLine.replace(/^LINE/, '') !== cleanFilter.replace(/^LINE/, '')) return false;
    }
    return true;
  }).map(r => {
    let status = r.paid_till || '';
    let startMonth = 12;
    let startYear = 2024;

    if (status && status.toUpperCase() !== 'N/A' && status.toUpperCase() !== 'NONE') {
      const parts = status.split(/[\s,\-\/]+/).filter(Boolean);
      const m = monthMap[(parts[0] || '').toUpperCase()] || 12;
      const y = parseInt(parts[1] || '2024');
      if (m && y) { startMonth = m; startYear = y; }
    } else {
      status = "N/A (Assumed DEC,2024)";
    }

    const monthsDelinquent = ((cutYear - startYear) * 12) + (targetMonth - startMonth);
    
    if (monthsDelinquent > 0) {
      return {
        line: r.line,
        residentId: r.resident_id,
        residentName: r.resident_name,
        streetName: r.street_name,
        paidTillStatus: status,
        monthsDelinquent,
        arrearsOwed: monthsDelinquent * 1300
      };
    }
    return null;
  }).filter(Boolean);

  return NextResponse.json({ success: true, records });
}
