import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!);

export async function POST(req: Request) {
  const { passkey } = await req.json();
  
  // Normalize phone
  let p = String(passkey).replace(/[\s\-\(\)\.]/g, "");
  if (p.startsWith("+234")) p = "0" + p.substring(4);
  else if (p.startsWith("234") && p.length > 10) p = "0" + p.substring(3);

  const { data: operator, error } = await supabase.from('operators').select('*').eq('passkey', p).single();

  if (error || !operator) {
    return NextResponse.json({ success: false, message: "Invalid Passkey." });
  }

  if (!operator.active) {
    return NextResponse.json({ success: false, message: "Account Deactivated Thanks Ole" });
  }

  // Check if currently locked
  if (operator.locked_until) {
    const lockTime = new Date(operator.locked_until).getTime();
    const now = new Date().getTime();
    if (now < lockTime) {
      return NextResponse.json({ success: false, message: "Account Deactivated Thanks Ole" });
    } else {
      // Lock expired, reset it automatically
      await supabase.from('operators').update({ failed_attempts: 0, locked_until: null }).eq('id', operator.id);
    }
  }

  // Verify Passkey
  if (operator.passkey === p) {
    // Success! Reset failed attempts
    await supabase.from('operators').update({ failed_attempts: 0 }).eq('id', operator.id);
    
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
  } else {
    // Wrong Passkey - increment attempts
    const newAttempts = (operator.failed_attempts || 0) + 1;
    const updates: any = { failed_attempts: newAttempts };

    if (newAttempts >= 3) {
      const lockUntil = new Date();
      lockUntil.setHours(lockUntil.getHours() + 24); // Lock for 24 hours
      updates.locked_until = lockUntil.toISOString();
      updates.active = false; 
    }

    await supabase.from('operators').update(updates).eq('id', operator.id);

    if (newAttempts >= 3) {
      return NextResponse.json({ success: false, message: "Account Deactivated Thanks Ole" });
    }
    return NextResponse.json({ success: false, message: "Invalid Passkey." });
  }
}