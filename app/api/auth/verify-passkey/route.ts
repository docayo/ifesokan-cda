import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!);

export async function POST(req: Request) {
  const { passkey } = await req.json();
  
  // Normalize phone (remove spaces, handle +234)
  let p = String(passkey).replace(/[\s\-\(\)\.]/g, "");
  if (p.startsWith("+234")) p = "0" + p.substring(4);
  else if (p.startsWith("234") && p.length > 10) p = "0" + p.substring(3);

  const { data: operator, error } = await supabase.from('operators').select('*').eq('passkey', p).single();

  if (error || !operator) return NextResponse.json({ success: false, message: "Passkey not found." });
  if (!operator.active) return NextResponse.json({ success: false, message: "Account deactivated. Contact Chairman." });

  const requirePinChange = operator.pin === '1234';

  return NextResponse.json({
    success: true,
    requirePinChange,
    operator: {
      id: operator.id,
      name: operator.name,
      role: operator.role,
      email: operator.email,
      passkey: operator.passkey,
      avatarUrl: operator.avatar_url,
      isChairman: operator.role === 'CHAIRMAN'
    }
  });
}
