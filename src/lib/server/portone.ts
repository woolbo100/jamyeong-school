if (typeof window !== 'undefined') {
  throw new Error('src/lib/server/portone must only be used on the server');
}

const PORTONE_V1_BASE_URL = 'https://api.iamport.kr';

interface CachedToken {
  accessToken: string;
  expiredAtEpochSec: number;
}

let cachedToken: CachedToken | null = null;

function getPortOneCredentials(): { impKey: string; impSecret: string } {
  const impKey = process.env.PORTONE_API_KEY;
  const impSecret = process.env.PORTONE_API_SECRET;
  if (!impKey || !impSecret) {
    throw new Error('PORTONE_API_KEY or PORTONE_API_SECRET is not configured');
  }
  return { impKey, impSecret };
}

export async function getPortOneAccessToken(): Promise<string> {
  const nowSec = Math.floor(Date.now() / 1000);
  if (cachedToken && cachedToken.expiredAtEpochSec - 60 > nowSec) {
    return cachedToken.accessToken;
  }

  const { impKey, impSecret } = getPortOneCredentials();
  const res = await fetch(`${PORTONE_V1_BASE_URL}/users/getToken`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ imp_key: impKey, imp_secret: impSecret }),
    cache: 'no-store',
  });

  const data = await res.json().catch(() => null);
  if (!res.ok || !data || data.code !== 0 || !data.response?.access_token) {
    throw new Error(`PortOne token request failed (status=${res.status}, code=${data?.code ?? 'unknown'})`);
  }

  cachedToken = {
    accessToken: data.response.access_token,
    expiredAtEpochSec: Number(data.response.expired_at) || nowSec + 1800,
  };
  return cachedToken.accessToken;
}

export interface PortOneV1Payment {
  imp_uid: string;
  merchant_uid: string;
  amount: number;
  cancel_amount: number;
  status: string;
  pay_method: string;
  pg_provider: string;
  sandbox?: boolean;
  paid_at: number | null;
  fail_reason?: string | null;
}

export async function fetchPortOnePayment(impUid: string): Promise<PortOneV1Payment> {
  const token = await getPortOneAccessToken();
  const res = await fetch(`${PORTONE_V1_BASE_URL}/payments/${encodeURIComponent(impUid)}`, {
    method: 'GET',
    headers: { Authorization: token },
    cache: 'no-store',
  });

  const data = await res.json().catch(() => null);
  if (!res.ok || !data || data.code !== 0 || !data.response) {
    throw new Error(`PortOne payment lookup failed (status=${res.status}, code=${data?.code ?? 'unknown'})`);
  }
  return data.response as PortOneV1Payment;
}

export async function cancelPortOnePayment(params: {
  impUid: string;
  merchantUid: string;
  reason: string;
  amount?: number;
  checksum?: number;
}): Promise<PortOneV1Payment> {
  const token = await getPortOneAccessToken();
  const body: Record<string, unknown> = {
    imp_uid: params.impUid,
    merchant_uid: params.merchantUid,
    reason: params.reason,
  };
  if (typeof params.amount === 'number') body.amount = params.amount;
  if (typeof params.checksum === 'number') body.checksum = params.checksum;

  const res = await fetch(`${PORTONE_V1_BASE_URL}/payments/cancel`, {
    method: 'POST',
    headers: {
      Authorization: token,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
    cache: 'no-store',
  });

  const data = await res.json().catch(() => null);
  if (!res.ok || !data || data.code !== 0 || !data.response) {
    throw new Error(`PortOne cancel failed (status=${res.status}, code=${data?.code ?? 'unknown'}, message=${data?.message ?? ''})`);
  }
  return data.response as PortOneV1Payment;
}

export function sanitizePortOnePayload(payment: PortOneV1Payment): Record<string, unknown> {
  return {
    imp_uid: payment.imp_uid,
    merchant_uid: payment.merchant_uid,
    amount: payment.amount,
    cancel_amount: payment.cancel_amount ?? 0,
    status: payment.status,
    pay_method: payment.pay_method,
    pg_provider: payment.pg_provider,
    sandbox: payment.sandbox ?? null,
    paid_at: payment.paid_at ?? null,
    fail_reason: payment.fail_reason ?? null,
  };
}
