import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { SignJWT } from 'jose';

const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!);
const getSecret = () => new TextEncoder().encode(process.env.JWT_SECRET!);

export async function POST(req: Request) {
  const { id, currentPin, newPin } = await req.json();

  const { data: op } = await supabase.from('operators').select('*').eq('id', id).single();
  if (!op) return NextResponse.json({ success: false, message: "Operator not found." });

  if (op.pin === '1234') {
    if (!newPin || newPin.length !== 4) return NextResponse.json({ success: false, message: "New PIN must be 4 digits." });
    await supabase.from('operators').update({ pin: newPin }).eq('id', id);
  } else {
    if (currentPin !== op.pin) return NextResponse.json({ success: false, message: "Invalid PIN." });
  }

  // Ensure permissions are always an object
  const defaultPerms = {
    search: { r: true, w: false, p: false },
    arrears: { r: true, w: false, p: false },
    financials: { r: false, w: false, p: false },
    audit: { r: false, w: false, p: false },
    inflow: { r: false, w: false, p: false },
    operators: { r: false, w: false, p: false },
    super_admin: { r: false, w: false, p: false },
    settings: { r: false, w: false, p: false }
  };
  
  let userPerms = op.permissions || defaultPerms;
  // Deep merge to ensure all keys exist even if DB is missing some
  userPerms = { ...defaultPerms, ...userPerms };

  const token = await new SignJWT({ 
    id: op.id, 
    role: op.role, 
    name: op.name, 
    passkey: op.passkey, 
    isChairman: op.role === 'CHAIRMAN',
    permissions: userPerms
  })
    .setProtectedHeader({ alg: 'HS256' })
    .setExpirationTime('24h')
    .sign(getSecret());

  const res = NextResponse.json({ success: true, permissions: userPerms });
  res.cookies.set('ifesokan_session', token, { httpOnly: true, secure: true, maxAge: 86400, path: '/' });
  return res;
}