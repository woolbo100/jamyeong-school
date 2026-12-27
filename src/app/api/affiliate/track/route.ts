import { NextResponse } from 'next/server';
import { createSupabaseAdminClient } from '@/lib/server/supabase-admin';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const code = String(body.partnerCode || '').trim().toUpperCase();
    const landingPath = String(body.landingPath || '/').slice(0, 200);

    if (!code) {
      return NextResponse.json({ ok: false, message: '추천 코드가 필요합니다.' }, { status: 400 });
    }

    const admin = createSupabaseAdminClient();
    const { data: partner } = await admin
      .from('affiliate_partners')
      .select('id, partner_code, name')
      .eq('partner_code', code)
      .eq('status', 'active')
      .maybeSingle();

    if (!partner) {
      return NextResponse.json({ ok: false, message: '유효하지 않은 추천인 코드입니다.' }, { status: 404 });
    }

    await admin.from('affiliate_clicks').insert({
      partner_id: partner.id,
      landing_path: landingPath,
    });

    const res = NextResponse.json({ ok: true, partnerCode: partner.partner_code, partnerName: partner.name });
    res.cookies.set('jm_ref', partner.partner_code, {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      maxAge: 60 * 60 * 24 * 30,
    });
    return res;
  } catch (err) {
    return NextResponse.json(
      { ok: false, message: err instanceof Error ? err.message : '추천인 추적 오류' },
      { status: 500 }
    );
  }
}
