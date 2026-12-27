import type { Metadata } from 'next';
import { createSupabaseAdminClient } from '@/lib/server/supabase-admin';
import EmailsClient, { EmailOutboxRow } from './EmailsClient';

export const metadata: Metadata = {
  title: '이메일 Outbox | 자명스쿨 어드민',
};

export default async function AdminEmailsPage() {
  const admin = createSupabaseAdminClient();
  const { data } = await admin
    .from('email_outbox')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(100);

  return <EmailsClient initialEmails={(data || []) as EmailOutboxRow[]} />;
}
