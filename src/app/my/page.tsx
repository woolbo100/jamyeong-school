import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { createClient } from '@/utils/supabase/server';
import { createSupabaseAdminClient } from '@/lib/server/supabase-admin';
import { NOINDEX_METADATA } from '@/lib/seo';
import ClassroomClient, { ClassroomCohort } from './ClassroomClient';

export const metadata: Metadata = {
  title: '내강의실 | 자명스쿨',
  ...NOINDEX_METADATA,
};

export default async function MyClassroomPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login?redirect=/my');
  }

  const admin = createSupabaseAdminClient();
  const nowIso = new Date().toISOString();

  // 1. 활성 수강권 + 활성 보충 수강 권한 조회
  const [{ data: enrollments }, { data: makeups }] = await Promise.all([
    admin
      .from('course_enrollments')
      .select('id, cohort_id, product_id, valid_until, cohort:course_cohorts(id, cohort_code, title, product_id)')
      .eq('user_id', user.id)
      .eq('status', 'active'),
    admin
      .from('makeup_grants')
      .select('id, target_cohort_id, valid_until, cohort:course_cohorts(id, cohort_code, title, product_id)')
      .eq('user_id', user.id)
      .eq('status', 'active')
      .gte('valid_until', nowIso),
  ]);

  const accessMap = new Map<string, {
    id: string;
    cohort_code: string;
    title: string;
    product_id: string;
    accessType: 'regular' | 'makeup';
    validUntil: string | null;
  }>();

  for (const e of enrollments || []) {
    if (e.valid_until && new Date(e.valid_until) < new Date()) continue;
    const c = Array.isArray(e.cohort) ? e.cohort[0] : (e.cohort as { id: string; cohort_code: string; title: string; product_id: string } | null);
    if (c) {
      accessMap.set(c.id, {
        ...c,
        accessType: 'regular',
        validUntil: e.valid_until,
      });
    }
  }

  for (const m of makeups || []) {
    const c = Array.isArray(m.cohort) ? m.cohort[0] : (m.cohort as { id: string; cohort_code: string; title: string; product_id: string } | null);
    if (c && !accessMap.has(c.id)) {
      accessMap.set(c.id, {
        ...c,
        accessType: 'makeup',
        validUntil: m.valid_until,
      });
    }
  }

  const cohortIds = [...accessMap.keys()];
  const productIds = [...new Set([...accessMap.values()].map((c) => c.product_id))];

  let modules: Array<{ id: string; cohort_id: string; title: string; description: string | null; sort_order: number }> = [];
  let lessons: Array<{
    id: string;
    module_id: string;
    cohort_id: string;
    title: string;
    summary: string | null;
    video_provider: string;
    video_id: string;
    sort_order: number;
  }> = [];
  let progressList: Array<{ lesson_id: string; is_completed: boolean; watched_seconds: number }> = [];
  let assets: Array<{ id: string; product_id: string; display_name: string; asset_kind: string }> = [];

  if (cohortIds.length > 0) {
    const [mRes, lRes, pRes, aRes] = await Promise.all([
      admin.from('course_modules').select('id, cohort_id, title, description, sort_order').in('cohort_id', cohortIds).eq('is_published', true).order('sort_order', { ascending: true }),
      admin.from('course_lessons').select('id, module_id, cohort_id, title, summary, video_provider, video_id, sort_order').in('cohort_id', cohortIds).eq('is_published', true).order('sort_order', { ascending: true }),
      admin.from('lesson_progress').select('lesson_id, is_completed, watched_seconds').eq('user_id', user.id),
      productIds.length > 0
        ? admin.from('delivery_assets').select('id, product_id, display_name, asset_kind').in('product_id', productIds).eq('is_active', true).order('sort_order', { ascending: true })
        : Promise.resolve({ data: [] }),
    ]);

    modules = mRes.data || [];
    lessons = lRes.data || [];
    progressList = pRes.data || [];
    assets = aRes.data || [];
  }

  const progressMap = new Map(progressList.map((p) => [p.lesson_id, p]));

  const cohorts: ClassroomCohort[] = [...accessMap.values()].map((c) => ({
    id: c.id,
    cohortCode: c.cohort_code,
    title: c.title,
    accessType: c.accessType,
    validUntil: c.validUntil,
    assets: assets.filter((a) => a.product_id === c.product_id),
    modules: modules
      .filter((m) => m.cohort_id === c.id)
      .map((m) => ({
        id: m.id,
        title: m.title,
        description: m.description,
        lessons: lessons
          .filter((l) => l.module_id === m.id)
          .map((l) => ({
            id: l.id,
            title: l.title,
            summary: l.summary,
            videoProvider: l.video_provider,
            videoId: l.video_id,
            isCompleted: Boolean(progressMap.get(l.id)?.is_completed),
          })),
      })),
  }));

  return <ClassroomClient cohorts={cohorts} />;
}
