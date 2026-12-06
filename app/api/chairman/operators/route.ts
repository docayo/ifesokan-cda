import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!);

function convertDriveUrl(url: string) {
  if (!url) return "";
  const match = url.match(/\/d\/([^\/]+)/) || url.match(/id=([^&]+)/);
  if (match && match[1]) return "https://lh3.googleusercontent.com/d/" + match[1];
  return url;
}

export async function GET() {
  const { data, error } = await supabase.from('operators').select('*').order('role', { ascending: true });
  if (error) return NextResponse.json({ success: false, message: error.message });

  return NextResponse.json({
    success: true,
    operators: data.map(op => ({
      rowIndex: op.id,
      role: op.role,
      name: op.name,
      email: op.email,
      phone: op.phone,
      avatarUrl: convertDriveUrl(op.avatar_url),
      isActive: op.active,
      passkey: op.passkey,
      pin: op.pin,
      isChairmanAccount: op.role === 'CHAIRMAN' || op.role === 'SUPER_ADMIN',
      permissions: op.permissions
    }))
  });
}

export async function POST(req: Request) {
  const body = await req.json();
  
  const { error } = await supabase.from('operators').insert({
    role: body.role,
    name: body.name,
    email: body.email,
    phone: body.passkey,
    passkey: body.passkey,
    pin: body.pin,
    avatar_url: body.avatarUrl,
    active: true,
    permissions: body.permissions
  });

  if (error) return NextResponse.json({ success: false, message: error.message });
  return NextResponse.json({ success: true, message: "Operator created!" });
}

export async function PATCH(req: Request) {
  const { id, currentStatus, permissions } = await req.json();
  
  if (currentStatus !== undefined) {
    const { data: op } = await supabase.from('operators').select('role').eq('id', id).single();
    if (op?.role === 'CHAIRMAN' || op?.role === 'SUPER_ADMIN') {
      return NextResponse.json({ success: false, message: "Security Warning: Cannot deactivate this account." });
    }
    await supabase.from('operators').update({ active: !currentStatus }).eq('id', id);
  }

  if (permissions !== undefined) {
    await supabase.from('operators').update({ permissions }).eq('id', id);
  }

  return NextResponse.json({ success: true, message: "Operator updated." });
}