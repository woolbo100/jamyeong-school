import type { Metadata } from 'next';
import { createSupabaseAdminClient } from '@/lib/server/supabase-admin';
import SchedulesClient, { AdminScheduleRow, SimpleOption } from './SchedulesClient';

export const metadata: Metadata = {
  title: '교육 일정 달력 관리 | 자명스쿨 어드민',
};

export default async function AdminSchedulesPage() {
  const admin = createSupabaseAdminClient();

  const [{ data: cohorts }, { data: products }, schedulesRes] = await Promise.all([
    admin.from('course_cohorts').select('id, cohort_code, title').order('created_at', { ascending: false }),
    admin.from('products').select('id, name').eq('is_active', true).order('name', { ascending: true }),
    admin
      .from('education_schedules')
      .select('*, cohort:course_cohorts(id, cohort_code, title), product:products(id, name)')
      .order('starts_at', { ascending: false })
      .limit(200),
  ]);

  const migrationPending = Boolean(schedulesRes.error && schedulesRes.error.message.includes('education_schedules'));
  const rows = migrationPending ? [] : schedulesRes.data || [];

  const linkMap = new Map<string, { join_url: string | null; access_level: string }>();
  if (rows.length > 0) {
    const { data: links } = await admin
      .from('education_schedule_links')
      .select('schedule_id, join_url, access_level')
      .in('schedule_id', rows.map((r) => r.id as string));
    for (const l of links || []) {
      linkMap.set(l.schedule_id as string, { join_url: l.join_url, access_level: l.access_level });
    }
  }

  const initialSchedules: AdminScheduleRow[] = rows.map((r) => ({
    ...r,
    join_url: linkMap.get(r.id)?.join_url || '',
    join_url_access: linkMap.get(r.id)?.access_level || 'cohort',
  }));

  return (
    <SchedulesClient
      initialSchedules={initialSchedules}
      cohorts={(cohorts || []).map((c) => ({ id: c.id, label: `[${c.cohort_code}] ${c.title}` })) as SimpleOption[]}
      products={(products || []).map((p) => ({ id: p.id, label: p.name })) as SimpleOption[]}
      migrationPending={migrationPending}
    />
  );
}
