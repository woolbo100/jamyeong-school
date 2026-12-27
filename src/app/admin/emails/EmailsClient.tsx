'use client';

import React, { useState } from 'react';
import { Mail, RefreshCw, XCircle } from 'lucide-react';

export interface EmailOutboxRow {
  id: string;
  template_key: string;
  to_email: string;
  subject: string;
  status: string;
  retry_count: number;
  last_error: string | null;
  created_at: string;
}

export default function EmailsClient({ initialEmails }: { initialEmails: EmailOutboxRow[] }) {
  const [emails, setEmails] = useState<EmailOutboxRow[]>(initialEmails);
  const [notice, setNotice] = useState<string | null>(null);

  const updateStatus = async (id: string, status: 'pending' | 'cancelled') => {
    setNotice(null);
    const res = await fetch('/api/admin/emails', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, status }),
    });
    const data = await res.json();
    if (res.ok && data.ok) {
      setEmails((prev) => prev.map((e) => (e.id === id ? data.email : e)));
      setNotice(`상태가 '${status}'로 변경되었습니다. (실제 외부 발송은 승인 후 워커 연결 시 동작)`);
    }
  };

  return (
    <div className="p-6 md:p-8 max-w-6xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#2E2723] flex items-center gap-2">
          <Mail className="w-6 h-6 text-[#8E6D38]" />
          이메일 Outbox 관리
        </h1>
        <p className="text-sm text-[#7C6656] mt-1">
          주문·결제·혜택 안내 이메일 발송 대기열을 조회하고 상태를 관리합니다. (현재 테스트 단계: 실제 고객 발송 차단 상태)
        </p>
      </div>

      {notice && (
        <div className="p-3.5 rounded-xl bg-[#FAF7F2] border border-[#C6A66B]/40 text-sm text-[#2E2723]">{notice}</div>
      )}

      <div className="bg-white border border-[#E8DFD3] rounded-2xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-[#FAF7F2] border-b border-[#E8DFD3] text-[#7C6656] text-xs">
                <th className="py-3 px-4">템플릿 / 제목</th>
                <th className="py-3 px-4">수신자</th>
                <th className="py-3 px-4">상태 / 재시도</th>
                <th className="py-3 px-4 text-right">큐 관리</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F0E8DC]">
              {emails.length === 0 ? (
                <tr><td colSpan={4} className="py-10 text-center text-[#8C7B6E]">적재된 이메일 큐가 없습니다.</td></tr>
              ) : (
                emails.map((e) => (
                  <tr key={e.id}>
                    <td className="py-3 px-4">
                      <div className="text-[11px] font-mono text-[#8E6D38]">{e.template_key}</div>
                      <div className="font-semibold text-[#2E2723]">{e.subject}</div>
                    </td>
                    <td className="py-3 px-4 text-xs text-[#5C4E42]">{e.to_email}</td>
                    <td className="py-3 px-4 text-xs">
                      <span className="font-semibold">{e.status}</span> (재시도 {e.retry_count}회)
                      {e.last_error && <div className="text-rose-600 text-[11px]">{e.last_error}</div>}
                    </td>
                    <td className="py-3 px-4 text-right space-x-1.5">
                      <button
                        type="button"
                        onClick={() => updateStatus(e.id, 'pending')}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-[#E0D5C5] text-xs font-semibold cursor-pointer"
                      >
                        <RefreshCw className="w-3 h-3" /> 대기전환
                      </button>
                      <button
                        type="button"
                        onClick={() => updateStatus(e.id, 'cancelled')}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-rose-200 text-rose-700 text-xs font-semibold cursor-pointer"
                      >
                        <XCircle className="w-3 h-3" /> 취소
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
