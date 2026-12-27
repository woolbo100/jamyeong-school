import type { Metadata } from 'next';
import { createSupabaseAdminClient } from '@/lib/server/supabase-admin';
import CurriculumClient, { CohortOption } from './CurriculumClient';

export const metadata: Metadata = {
  title: '커리큘럼·VOD 관리 | 자명스쿨 어드민',
};

export default async function AdminCurriculumPage() {
  const admin = createSupabaseAdminClient();
  const { data: cohorts } = await admin
    .from('course_cohorts')
    .select('id, cohort_code, title')
    .order('created_at', { ascending: false });

  return <CurriculumClient cohorts={(cohorts || []) as CohortOption[]} />;
}
