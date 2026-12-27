import type { Metadata } from 'next';
import { createSupabaseAdminClient } from '@/lib/server/supabase-admin';
import CohortsClient, { AdminCohort, AdminEnrollment, SimpleProduct } from './CohortsClient';

export const metadata: Metadata = {
  title: '기수·수강권 관리 | 자명스쿨 어드민',
};

export default async function AdminCohortsPage() {
  const admin = createSupabaseAdminClient();

  const [{ data: cohorts }, { data: products }, { data: enrollments }] = await Promise.all([
    admin
      .from('course_cohorts')
      .select('*, product:products(id, name, slug, product_type)')
      .order('created_at', { ascending: false }),
    admin
      .from('products')
      .select('id, name, product_type')
      .in('product_type', ['course', 'oneday'])
      .order('name', { ascending: true }),
    admin
      .from('course_enrollments')
      .select('*, cohort:course_cohorts(id, cohort_code, title), product:products(id, name)')
      .order('created_at', { ascending: false })
      .limit(100),
  ]);

  const userIds = [...new Set((enrollments || []).map((e) => e.user_id as string))];
  const profileMap = new Map<string, { name: string | null; email: string | null }>();
  if (userIds.length > 0) {
    const { data: profiles } = await admin.from('profiles').select('id, name, email').in('id', userIds);
    for (const p of profiles || []) {
      profileMap.set(p.id, { name: p.name, email: p.email });
    }
  }

  const enrichedEnrollments = (enrollments || []).map((e) => ({
    ...e,
    profile: profileMap.get(e.user_id) || { name: null, email: null },
  }));

  return (
    <CohortsClient
      initialCohorts={(cohorts || []) as AdminCohort[]}
      courseProducts={(products || []) as SimpleProduct[]}
      initialEnrollments={enrichedEnrollments as AdminEnrollment[]}
    />
  );
}
