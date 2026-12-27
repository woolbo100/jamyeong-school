import type { Metadata } from 'next';
import { createSupabaseAdminClient } from '@/lib/server/supabase-admin';
import BenefitsClient, { MakeupGrantRow, OnedayBenefitRow } from './BenefitsClient';

export const metadata: Metadata = {
  title: '보충·원데이 혜택 관리 | 자명스쿨 어드민',
};

export default async function AdminBenefitsPage() {
  const admin = createSupabaseAdminClient();

  const [{ data: benefits }, { data: grants }, { data: enrollments }, { data: cohorts }] = await Promise.all([
    admin.from('oneday_attendance_benefits').select('*').order('created_at', { ascending: false }).limit(100),
    admin
      .from('makeup_grants')
      .select('*, target_cohort:course_cohorts(id, cohort_code, title)')
      .order('created_at', { ascending: false })
      .limit(100),
    admin
      .from('course_enrollments')
      .select('id, user_id, product_id, cohort:course_cohorts(title)')
      .eq('status', 'active')
      .order('created_at', { ascending: false })
      .limit(100),
    admin
      .from('course_cohorts')
      .select('id, product_id, cohort_code, title')
      .eq('is_makeup_eligible', true)
      .order('created_at', { ascending: false }),
  ]);

  const userIds = [
    ...new Set([
      ...(benefits || []).map((b) => b.user_id as string),
      ...(grants || []).map((g) => g.user_id as string),
      ...(enrollments || []).map((e) => e.user_id as string),
    ]),
  ];
  const profileMap = new Map<string, { name: string | null; email: string | null }>();
  if (userIds.length > 0) {
    const { data: profiles } = await admin.from('profiles').select('id, name, email').in('id', userIds);
    for (const p of profiles || []) profileMap.set(p.id, { name: p.name, email: p.email });
  }

  return (
    <BenefitsClient
      initialBenefits={(benefits || []).map((b) => ({
        ...b,
        remaining_credits: Math.max(0, Number(b.total_credits) - Number(b.used_credits)),
        profile: profileMap.get(b.user_id) || { name: null, email: null },
      })) as OnedayBenefitRow[]}
      initialGrants={(grants || []).map((g) => ({
        ...g,
        profile: profileMap.get(g.user_id) || { name: null, email: null },
      })) as MakeupGrantRow[]}
      enrollmentOptions={(enrollments || []).map((e) => ({
        id: e.id,
        label: `${profileMap.get(e.user_id)?.email || e.user_id} (${(Array.isArray(e.cohort) ? e.cohort[0]?.title : (e.cohort as { title?: string } | null)?.title) || '기수'})`,
      }))}
      cohortOptions={(cohorts || []).map((c) => ({
        id: c.id,
        label: `[${c.cohort_code}] ${c.title}`,
      }))}
    />
  );
}
