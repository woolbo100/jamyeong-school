import crypto from 'crypto';
import { createSupabaseAdminClient } from './supabase-admin';
import { isPortOneTestMode, isServerPaymentEnabled, getPaymentMaintenanceResponse } from './payment-config';
import { cancelPortOnePayment, fetchPortOnePayment, sanitizePortOnePayload } from './portone';
import { validateCouponForOrder } from './coupon-service';

if (typeof window !== 'undefined') {
  throw new Error('src/lib/server/order-service must only be used on the server');
}

export interface OrderItemInput {
  productId: string;
  optionId?: string | null;
  quantity?: number;
  cohortId?: string | null;
}

export interface PrepareOrderInput {
  userId?: string | null;
  buyerName: string;
  buyerEmail: string;
  buyerPhone?: string | null;
  paymentMethod: 'card' | 'easy_pay' | 'bank_transfer_manual';
  items: OrderItemInput[];
  couponCode?: string;
  userCouponId?: string;
  affiliateCode?: string | null;
  depositorName?: string | null;
}

function generateMerchantUid(): string {
  const ts = Date.now().toString(36).toUpperCase();
  const rnd = crypto.randomBytes(4).toString('hex').toUpperCase();
  return `JM-${ts}-${rnd}`;
}

function computeEffectivePrice(product: {
  base_price: number;
  sale_price: number | null;
  sale_starts_at: string | null;
  sale_ends_at: string | null;
}): { price: number; isSale: boolean } {
  const now = new Date();
  if (product.sale_price !== null && product.sale_price < product.base_price) {
    const startOk = !product.sale_starts_at || new Date(product.sale_starts_at) <= now;
    const endOk = !product.sale_ends_at || new Date(product.sale_ends_at) >= now;
    if (startOk && endOk) {
      return { price: product.sale_price, isSale: true };
    }
  }
  return { price: product.base_price, isSale: false };
}

/**
 * 1. 주문 사전 생성 (DB 상품/옵션 가격 + 쿠폰 서버 검증 → orders, order_items, order_security_meta)
 */
export async function prepareOrder(input: PrepareOrderInput) {
  if (!isServerPaymentEnabled()) {
    return { status: 503, ...getPaymentMaintenanceResponse() };
  }

  if (!input.items || input.items.length === 0) {
    return { ok: false as const, status: 400, code: 'EMPTY_ITEMS', message: '주문할 상품이 없습니다.' };
  }

  const admin = createSupabaseAdminClient();
  const productIds = [...new Set(input.items.map((i) => i.productId))];

  const { data: products, error: prodErr } = await admin
    .from('products')
    .select('*')
    .in('id', productIds)
    .eq('is_active', true);

  if (prodErr || !products || products.length === 0) {
    return { ok: false as const, status: 400, code: 'INVALID_PRODUCTS', message: '유효한 상품을 찾을 수 없습니다.' };
  }

  const productMap = new Map(products.map((p) => [p.id as string, p]));
  let subtotalAmount = 0;
  let hasSaleItem = false;
  const resolvedProductTypes: string[] = [];
  const preparedItems: Array<{
    product_id: string;
    product_slug: string;
    product_name: string;
    product_type: string;
    option_name: string | null;
    unit_price: number;
    quantity: number;
    discount_amount: number;
    line_total: number;
    bundle_snapshot: Record<string, unknown> | null;
  }> = [];

  for (const item of input.items) {
    const product = productMap.get(item.productId);
    if (!product) {
      return { ok: false as const, status: 400, code: 'PRODUCT_NOT_FOUND', message: '판매 중이 아닌 상품이 포함되어 있습니다.' };
    }

    const qty = Math.max(1, Math.floor(item.quantity || 1));
    const { price: baseEffective, isSale } = computeEffectivePrice(product);
    if (isSale) hasSaleItem = true;

    let optionDelta = 0;
    let optionName: string | null = null;
    if (item.optionId) {
      const { data: opt } = await admin
        .from('product_options')
        .select('name, price_delta')
        .eq('id', item.optionId)
        .eq('product_id', item.productId)
        .eq('is_active', true)
        .maybeSingle();
      if (opt) {
        optionDelta = Number(opt.price_delta || 0);
        optionName = String(opt.name);
      }
    }

    const unitPrice = Math.max(0, baseEffective + optionDelta);
    const lineTotal = unitPrice * qty;
    subtotalAmount += lineTotal;
    resolvedProductTypes.push(String(product.product_type));

    // 기수 신청인 경우 모집 상태 및 정원 서버 검증 (신청 종료 기수 차단)
    if (item.cohortId) {
      const { data: cohort } = await admin
        .from('course_cohorts')
        .select('id, product_id, status, max_capacity')
        .eq('id', item.cohortId)
        .maybeSingle();

      if (!cohort || cohort.product_id !== product.id) {
        return { ok: false as const, status: 400, code: 'INVALID_COHORT', message: '유효하지 않은 기수입니다.' };
      }
      if (!['recruiting', 'upcoming'].includes(cohort.status)) {
        return { ok: false as const, status: 400, code: 'COHORT_CLOSED', message: '신청이 마감된 기수입니다.' };
      }
      if (cohort.max_capacity) {
        const { count: enrolledCount } = await admin
          .from('course_enrollments')
          .select('id', { count: 'exact', head: true })
          .eq('cohort_id', cohort.id)
          .eq('status', 'active');
        if ((enrolledCount || 0) >= Number(cohort.max_capacity)) {
          return { ok: false as const, status: 400, code: 'COHORT_FULL', message: '해당 기수 정원이 마감되었습니다.' };
        }
      }
    }

    preparedItems.push({
      product_id: String(product.id),
      product_slug: String(product.slug),
      product_name: String(product.name),
      product_type: String(product.product_type),
      option_name: optionName,
      unit_price: unitPrice,
      quantity: qty,
      discount_amount: 0,
      line_total: lineTotal,
      bundle_snapshot: item.cohortId ? { cohort_id: item.cohortId } : null,
    });
  }

  // 쿠폰 서버 검증
  let discountAmount = 0;
  let couponId: string | null = null;
  let userCouponId: string | undefined;
  let couponSnapshot: Record<string, unknown> | null = null;

  if (input.couponCode || input.userCouponId) {
    const couponRes = await validateCouponForOrder({
      couponCode: input.couponCode,
      userCouponId: input.userCouponId,
      userId: input.userId,
      subtotalAmount,
      productIds,
      productTypes: resolvedProductTypes,
      hasSaleItem,
    });
    if (!couponRes.valid) {
      return { ok: false as const, status: 400, code: 'INVALID_COUPON', message: couponRes.reason || '쿠폰 적용 실패' };
    }
    discountAmount = couponRes.discountAmount;
    couponId = couponRes.couponId || null;
    userCouponId = couponRes.userCouponId;
    couponSnapshot = couponRes.snapshot || null;
  }

  const totalAmount = Math.max(0, subtotalAmount - discountAmount);
  const merchantUid = generateMerchantUid();
  const isTest = isPortOneTestMode();

  // 무통장입금인 경우 기본 계좌 조회
  let bankFields: { bank_name?: string; bank_account?: string; account_holder?: string } = {};
  if (input.paymentMethod === 'bank_transfer_manual') {
    const { data: bank } = await admin
      .from('bank_accounts')
      .select('bank_name, account_number, account_holder')
      .eq('is_active', true)
      .order('is_default', { ascending: false })
      .order('sort_order', { ascending: true })
      .limit(1)
      .maybeSingle();

    if (bank) {
      bankFields = {
        bank_name: bank.bank_name,
        bank_account: bank.account_number,
        account_holder: bank.account_holder,
      };
    }
  }

  // 추천인 코드 서버 검증 (존재하고 활성인 파트너 코드만 반영, 위변조 코드 무시)
  let verifiedAffiliateCode: string | null = null;
  if (input.affiliateCode?.trim()) {
    const candidate = input.affiliateCode.trim().toUpperCase();
    const { data: partner } = await admin
      .from('affiliate_partners')
      .select('partner_code')
      .eq('partner_code', candidate)
      .eq('status', 'active')
      .maybeSingle();
    if (partner?.partner_code) {
      verifiedAffiliateCode = String(partner.partner_code);
    }
  }

  const { data: order, error: orderErr } = await admin
    .from('orders')
    .insert({
      merchant_uid: merchantUid,
      user_id: input.userId || null,
      buyer_name: input.buyerName.trim(),
      buyer_email: input.buyerEmail.trim().toLowerCase(),
      buyer_phone: input.buyerPhone?.trim() || null,
      order_status: 'pending',
      payment_status: '결제대기',
      payment_method: input.paymentMethod,
      subtotal_amount: subtotalAmount,
      discount_amount: discountAmount,
      total_amount: totalAmount,
      coupon_id: couponId,
      coupon_snapshot: couponSnapshot,
      affiliate_code: verifiedAffiliateCode,
      depositor_name: input.depositorName?.trim() || null,
      is_test: isTest,
      ...bankFields,
    })
    .select('*')
    .single();

  if (orderErr || !order) {
    throw new Error(`Failed to create order: ${orderErr?.message}`);
  }

  await admin.from('order_items').insert(
    preparedItems.map((it) => ({ ...it, order_id: order.id }))
  );

  await admin.from('order_security_meta').insert({
    order_id: order.id,
    expected_amount: totalAmount,
  });

  if (couponId) {
    await admin.from('coupon_redemptions').insert({
      coupon_id: couponId,
      user_coupon_id: userCouponId || null,
      order_id: order.id,
      user_id: input.userId || null,
      discount_amount: discountAmount,
      status: 'reserved',
    });
    if (userCouponId) {
      await admin
        .from('user_coupons')
        .update({ status: 'reserved', reserved_order_id: order.id, updated_at: new Date().toISOString() })
        .eq('id', userCouponId);
    }
  }

  return {
    ok: true as const,
    order: {
      id: order.id,
      merchantUid: order.merchant_uid,
      subtotalAmount,
      discountAmount,
      totalAmount,
      isTest,
      bankName: order.bank_name,
      bankAccount: order.bank_account,
      accountHolder: order.account_holder,
    },
  };
}

/**
 * 결제 완료 후 디지털 권한 / 수강권 / 원데이 혜택 / 추천인 수수료 자동 부여
 */
async function grantOrderFulfillments(orderId: string) {
  const admin = createSupabaseAdminClient();

  const { data: order } = await admin
    .from('orders')
    .select('id, user_id, buyer_email, total_amount, affiliate_code')
    .eq('id', orderId)
    .single();

  if (!order || !order.user_id) return;

  const { data: items } = await admin
    .from('order_items')
    .select('*')
    .eq('order_id', orderId);

  for (const item of items || []) {
    if (!item.product_id) continue;

    // 1) 디지털/강의 권한 부여
    const entType =
      item.product_type === 'course' || item.product_type === 'oneday' || item.product_type === 'digital_ebook' || item.product_type === 'digital_tool'
        ? item.product_type
        : 'digital_ebook';

    const { data: ent } = await admin
      .from('user_entitlements')
      .upsert(
        {
          user_id: order.user_id,
          order_id: order.id,
          product_id: item.product_id,
          entitlement_type: entType,
          status: 'active',
          granted_at: new Date().toISOString(),
        },
        { onConflict: 'user_id,product_id,order_id' }
      )
      .select('id')
      .maybeSingle();

    // 2) 정규 강의인 경우 기수 수강권 + 원데이 2회 혜택 자동 발급
    if (item.product_type === 'course') {
      const cohortId = (item.bundle_snapshot as Record<string, unknown> | null)?.cohort_id as string | undefined;
      let targetCohortId = cohortId;

      if (!targetCohortId) {
        const { data: openCohort } = await admin
          .from('course_cohorts')
          .select('id')
          .eq('product_id', item.product_id)
          .in('status', ['recruiting', 'upcoming', 'in_progress'])
          .order('created_at', { ascending: false })
          .limit(1)
          .maybeSingle();
        targetCohortId = openCohort?.id;
      }

      if (targetCohortId) {
        const { data: enrollment } = await admin
          .from('course_enrollments')
          .upsert(
            {
              user_id: order.user_id,
              product_id: item.product_id,
              cohort_id: targetCohortId,
              order_id: order.id,
              entitlement_id: ent?.id || null,
              status: 'active',
              valid_from: new Date().toISOString(),
            },
            { onConflict: 'user_id,cohort_id' }
          )
          .select('id')
          .maybeSingle();

        // 원데이 2회 참석 혜택 자동 부여 (동일 주문 중복 방지)
        const { count: existingBenefit } = await admin
          .from('oneday_attendance_benefits')
          .select('id', { count: 'exact', head: true })
          .eq('source_order_id', order.id)
          .eq('user_id', order.user_id);

        if ((existingBenefit || 0) === 0) {
          await admin.from('oneday_attendance_benefits').insert({
            user_id: order.user_id,
            source_enrollment_id: enrollment?.id || null,
            source_order_id: order.id,
            total_credits: 2,
            used_credits: 0,
            status: 'active',
          });
        }
      }
    }

    await admin
      .from('order_items')
      .update({ fulfillment_status: 'ready' })
      .eq('id', item.id);
  }

  // 3) 추천인 수수료 기록 (있을 경우)
  if (order.affiliate_code) {
    const { data: partner } = await admin
      .from('affiliate_partners')
      .select('id, commission_rate, status')
      .eq('partner_code', order.affiliate_code)
      .eq('status', 'active')
      .maybeSingle();

    if (partner) {
      const commissionAmount = Math.floor((Number(order.total_amount) * Number(partner.commission_rate)) / 100);
      await admin.from('affiliate_order_commissions').upsert(
        {
          partner_id: partner.id,
          order_id: order.id,
          order_amount: order.total_amount,
          commission_rate: partner.commission_rate,
          commission_amount: commissionAmount,
          status: 'confirmed',
        },
        { onConflict: 'order_id' }
      );
    }
  }
}

/**
 * 2. PortOne 결제 완료 검증 (금액 대조 + 중복 방지 + 권한/쿠폰 확정 + Outbox 적재)
 */
export async function completePortOnePayment(params: {
  impUid: string;
  merchantUid: string;
  userId?: string | null;
}) {
  const admin = createSupabaseAdminClient();

  const { data: order, error: orderErr } = await admin
    .from('orders')
    .select('*')
    .eq('merchant_uid', params.merchantUid)
    .maybeSingle();

  if (orderErr || !order) {
    return { ok: false as const, status: 404, code: 'ORDER_NOT_FOUND', message: '주문을 찾을 수 없습니다.' };
  }

  if (order.payment_status === '결제완료') {
    return { ok: true as const, alreadyPaid: true, orderId: order.id, merchantUid: order.merchant_uid };
  }

  const { data: secMeta } = await admin
    .from('order_security_meta')
    .select('expected_amount')
    .eq('order_id', order.id)
    .maybeSingle();

  const expectedAmount = secMeta?.expected_amount ?? order.total_amount;

  // PortOne REST API 직접 조회로 결제 금액/상태 서버 검증
  const pgPayment = await fetchPortOnePayment(params.impUid);
  if (pgPayment.merchant_uid !== params.merchantUid) {
    return { ok: false as const, status: 400, code: 'MERCHANT_UID_MISMATCH', message: '주문번호가 일치하지 않습니다.' };
  }
  if (pgPayment.status !== 'paid') {
    return { ok: false as const, status: 400, code: 'NOT_PAID', message: `결제 완료 상태가 아닙니다 (${pgPayment.status}).` };
  }
  if (Number(pgPayment.amount) !== Number(expectedAmount)) {
    return { ok: false as const, status: 400, code: 'AMOUNT_MISMATCH', message: '결제 금액이 서버 주문 금액과 일치하지 않습니다.' };
  }

  const nowIso = new Date().toISOString();

  await admin.from('payments').upsert(
    {
      order_id: order.id,
      provider: 'portone_v1',
      imp_uid: pgPayment.imp_uid,
      merchant_uid: pgPayment.merchant_uid,
      amount: pgPayment.amount,
      cancel_amount: pgPayment.cancel_amount || 0,
      status: pgPayment.status,
      pay_method: pgPayment.pay_method,
      pg_provider: pgPayment.pg_provider,
      is_sandbox: Boolean(pgPayment.sandbox ?? isPortOneTestMode()),
      raw_meta: sanitizePortOnePayload(pgPayment),
      paid_at: pgPayment.paid_at ? new Date(pgPayment.paid_at * 1000).toISOString() : nowIso,
      updated_at: nowIso,
    },
    { onConflict: 'imp_uid' }
  );

  await admin
    .from('orders')
    .update({
      order_status: 'paid',
      payment_status: '결제완료',
      paid_at: nowIso,
      updated_at: nowIso,
    })
    .eq('id', order.id);

  // 쿠폰 확정
  await admin
    .from('coupon_redemptions')
    .update({ status: 'applied', updated_at: nowIso })
    .eq('order_id', order.id)
    .eq('status', 'reserved');

  await admin
    .from('user_coupons')
    .update({ status: 'used', used_order_id: order.id, used_at: nowIso, updated_at: nowIso })
    .eq('reserved_order_id', order.id)
    .eq('status', 'reserved');

  await grantOrderFulfillments(order.id);

  // 실제 이메일은 즉시 발송하지 않고 Outbox 큐에만 기록
  await admin.from('email_outbox').insert({
    template_key: 'order_paid',
    to_email: order.buyer_email,
    subject: `[자명스쿨] 주문 및 결제가 완료되었습니다 (${order.merchant_uid})`,
    payload: { order_id: order.id, merchant_uid: order.merchant_uid, is_test: order.is_test },
    status: 'pending',
  });

  return { ok: true as const, alreadyPaid: false, orderId: order.id, merchantUid: order.merchant_uid };
}

/**
 * 3. PortOne 웹훅 멱등 처리 (중복 웹훅 차단)
 */
export async function handlePortOneWebhook(payload: {
  imp_uid?: string;
  merchant_uid?: string;
  status?: string;
}) {
  const admin = createSupabaseAdminClient();
  if (!payload.imp_uid || !payload.merchant_uid) {
    return { ok: false as const, status: 400, message: 'imp_uid and merchant_uid are required' };
  }

  const dedupeKey = `portone_v1:${payload.imp_uid}:${payload.status || 'unknown'}`;
  const { data: existing } = await admin
    .from('payment_webhook_events')
    .select('id, status')
    .eq('dedupe_key', dedupeKey)
    .maybeSingle();

  if (existing?.status === 'processed') {
    return { ok: true as const, duplicate: true };
  }

  await admin.from('payment_webhook_events').upsert(
    {
      provider: 'portone_v1',
      dedupe_key: dedupeKey,
      imp_uid: payload.imp_uid,
      merchant_uid: payload.merchant_uid,
      status: 'processing',
      payload,
    },
    { onConflict: 'dedupe_key' }
  );

  try {
    if (payload.status === 'paid') {
      await completePortOnePayment({ impUid: payload.imp_uid, merchantUid: payload.merchant_uid });
    }
    await admin
      .from('payment_webhook_events')
      .update({ status: 'processed', processed_at: new Date().toISOString() })
      .eq('dedupe_key', dedupeKey);
    return { ok: true as const, duplicate: false };
  } catch (err) {
    await admin
      .from('payment_webhook_events')
      .update({
        status: 'failed',
        error_message: err instanceof Error ? err.message : 'Unknown error',
      })
      .eq('dedupe_key', dedupeKey);
    throw err;
  }
}

/**
 * 4. 관리자 무통장입금 확인 → 결제완료 처리 및 권한 자동 발급
 */
export async function confirmBankTransferDeposit(orderId: string, adminUserId: string) {
  const admin = createSupabaseAdminClient();
  const { data: order, error } = await admin
    .from('orders')
    .select('*')
    .eq('id', orderId)
    .maybeSingle();

  if (error || !order) {
    return { ok: false as const, status: 404, message: '주문을 찾을 수 없습니다.' };
  }
  if (order.payment_status === '결제완료') {
    return { ok: true as const, alreadyPaid: true };
  }
  if (order.payment_method !== 'bank_transfer_manual') {
    return { ok: false as const, status: 400, message: '무통장입금 주문만 입금 확인이 가능합니다.' };
  }

  const nowIso = new Date().toISOString();
  // 동시 입금 확인 요청 방지: 아직 '결제완료'가 아닐 때만 원자적 전환
  const { data: lockedOrder, error: lockErr } = await admin
    .from('orders')
    .update({
      order_status: 'paid',
      payment_status: '결제완료',
      paid_at: nowIso,
      updated_at: nowIso,
    })
    .eq('id', order.id)
    .neq('payment_status', '결제완료')
    .select('id')
    .maybeSingle();

  if (lockErr) throw new Error(lockErr.message);
  if (!lockedOrder) {
    return { ok: true as const, alreadyPaid: true };
  }

  await admin
    .from('coupon_redemptions')
    .update({ status: 'applied', updated_at: nowIso })
    .eq('order_id', order.id)
    .eq('status', 'reserved');

  await admin
    .from('user_coupons')
    .update({ status: 'used', used_order_id: order.id, used_at: nowIso, updated_at: nowIso })
    .eq('reserved_order_id', order.id)
    .eq('status', 'reserved');

  await grantOrderFulfillments(order.id);

  await admin.from('admin_audit_logs').insert({
    actor_user_id: adminUserId,
    action: 'confirm_bank_transfer_deposit',
    target_table: 'orders',
    target_id: order.id,
    detail: { merchant_uid: order.merchant_uid, total_amount: order.total_amount },
  });

  return { ok: true as const, alreadyPaid: false };
}

/**
 * 5. 주문 취소 및 전액/부분 환불
 * - 기존 환불 누적 금액을 반영하여 결제 금액 초과 환불 차단
 * - 부분 환불 시 수강권/미사용 교육 혜택 유지 또는 회수 선택 가능 (사용된 원데이 이력은 절대 삭제 안 함)
 * - 부분 환불 시 쿠폰 자동 복원 금지, 전액 환불 시 쿠폰 유효기간/정책 검증 후 복원
 */
export async function cancelOrRefundOrder(params: {
  orderId: string;
  adminUserId: string;
  reason: string;
  refundAmount?: number;
  revokeEntitlements?: boolean;
}) {
  const admin = createSupabaseAdminClient();
  const { data: order } = await admin
    .from('orders')
    .select('*')
    .eq('id', params.orderId)
    .maybeSingle();

  if (!order) {
    return { ok: false as const, status: 404, message: '주문을 찾을 수 없습니다.' };
  }
  if (order.payment_status === '환불완료' || order.payment_status === '취소완료') {
    return { ok: true as const, alreadyProcessed: true };
  }

  const nowIso = new Date().toISOString();
  const wasPaid = order.payment_status === '결제완료';
  const totalAmount = Number(order.total_amount || 0);

  // 기존 환불 누적 금액 조회 (payments.cancel_amount 기준)
  const { data: paymentRow } = await admin
    .from('payments')
    .select('id, imp_uid, merchant_uid, amount, cancel_amount, status')
    .eq('order_id', order.id)
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle();

  const alreadyRefunded = Number(paymentRow?.cancel_amount || 0);
  const remainingRefundable = Math.max(0, totalAmount - alreadyRefunded);

  const requestedAmount = wasPaid
    ? (typeof params.refundAmount === 'number' && !Number.isNaN(params.refundAmount)
        ? Math.floor(params.refundAmount)
        : remainingRefundable)
    : 0;

  if (wasPaid) {
    if (requestedAmount <= 0) {
      return { ok: false as const, status: 400, message: '환불 금액은 1원 이상이어야 합니다.' };
    }
    if (requestedAmount > remainingRefundable) {
      return {
        ok: false as const,
        status: 400,
        message: `환불 요청 금액(${requestedAmount.toLocaleString()}원)이 잔여 환불 가능 금액(${remainingRefundable.toLocaleString()}원)을 초과합니다.`,
      };
    }
  }

  const nextCumulativeRefunded = alreadyRefunded + requestedAmount;
  const isFullRefund = !wasPaid || nextCumulativeRefunded >= totalAmount;
  const shouldRevoke = typeof params.revokeEntitlements === 'boolean'
    ? params.revokeEntitlements
    : isFullRefund;

  // 외부 PG 환불 (카드/간편결제 + imp_uid 존재 시)
  if (wasPaid && order.payment_method !== 'bank_transfer_manual' && paymentRow?.imp_uid) {
    await cancelPortOnePayment({
      impUid: paymentRow.imp_uid,
      merchantUid: paymentRow.merchant_uid,
      reason: params.reason,
      amount: requestedAmount,
      checksum: remainingRefundable,
    });
  }

  // payments 누적 환불액 기록 (무통장입금도 payments 레코드에 누적 기록)
  if (wasPaid) {
    if (paymentRow) {
      const { data: lockedPay, error: payLockErr } = await admin
        .from('payments')
        .update({
          cancel_amount: nextCumulativeRefunded,
          status: isFullRefund ? 'cancelled' : 'paid',
          updated_at: nowIso,
        })
        .eq('id', paymentRow.id)
        .eq('cancel_amount', alreadyRefunded)
        .select('id')
        .maybeSingle();
      if (payLockErr) throw new Error(payLockErr.message);
      if (!lockedPay) {
        return { ok: false as const, status: 409, message: '동시 환불 요청이 감지되었습니다. 새로고침 후 다시 확인해 주세요.' };
      }
    } else {
      await admin.from('payments').insert({
        order_id: order.id,
        provider: 'bank_transfer_manual',
        merchant_uid: order.merchant_uid,
        amount: totalAmount,
        cancel_amount: nextCumulativeRefunded,
        status: isFullRefund ? 'cancelled' : 'paid',
        pay_method: 'bank_transfer_manual',
        is_sandbox: Boolean(order.is_test),
        paid_at: order.paid_at || nowIso,
      });
    }
  }

  // 전액 환불 또는 미결제 취소인 경우에만 orders 상태를 최종 종료로 전환
  if (isFullRefund) {
    const { data: lockedRefund, error: refundLockErr } = await admin
      .from('orders')
      .update({
        order_status: wasPaid ? 'refunded' : 'cancelled',
        payment_status: wasPaid ? '환불완료' : '취소완료',
        cancelled_at: wasPaid ? null : nowIso,
        refunded_at: wasPaid ? nowIso : null,
        updated_at: nowIso,
      })
      .eq('id', order.id)
      .eq('payment_status', order.payment_status)
      .select('id')
      .maybeSingle();

    if (refundLockErr) throw new Error(refundLockErr.message);
    if (!lockedRefund) {
      return { ok: true as const, alreadyProcessed: true };
    }
  } else {
    await admin.from('orders').update({ updated_at: nowIso }).eq('id', order.id);
  }

  // 수강권 및 미사용 교육 혜택 회수 (선택적; 이미 사용한 원데이 이력 oneday_attendance_logs는 삭제하지 않음)
  if (shouldRevoke) {
    await admin
      .from('user_entitlements')
      .update({ status: 'revoked', revoked_at: nowIso })
      .eq('order_id', order.id);

    await admin
      .from('course_enrollments')
      .update({ status: 'revoked', revoked_at: nowIso, revoke_reason: params.reason, updated_at: nowIso })
      .eq('order_id', order.id);

    await admin
      .from('oneday_attendance_benefits')
      .update({ status: 'revoked', updated_at: nowIso })
      .eq('source_order_id', order.id);

    await admin
      .from('order_items')
      .update({ fulfillment_status: 'revoked' })
      .eq('order_id', order.id);
  }

  // 전액 환불/취소 시 추천인 수수료 취소 + 쿠폰 유효기간 검증 후 복원 (부분 환불 시 쿠폰 자동 복원 금지)
  if (isFullRefund) {
    await admin
      .from('affiliate_order_commissions')
      .update({ status: 'cancelled', updated_at: nowIso })
      .eq('order_id', order.id);

    const snapshot = order.coupon_snapshot as Record<string, unknown> | null;
    if (order.coupon_id && snapshot?.restore_on_full_cancel !== false) {
      const { data: couponRow } = await admin
        .from('coupons')
        .select('is_active, is_archived, ends_at')
        .eq('id', order.coupon_id)
        .maybeSingle();

      const couponStillValid =
        couponRow &&
        !couponRow.is_archived &&
        (!couponRow.ends_at || new Date(couponRow.ends_at as string) > new Date());

      if (couponStillValid) {
        await admin
          .from('coupon_redemptions')
          .update({ status: 'restored', updated_at: nowIso })
          .eq('order_id', order.id)
          .in('status', ['reserved', 'applied']);

        await admin
          .from('user_coupons')
          .update({
            status: 'available',
            reserved_order_id: null,
            used_order_id: null,
            restored_at: nowIso,
            updated_at: nowIso,
          })
          .or(`reserved_order_id.eq.${order.id},used_order_id.eq.${order.id}`);
      }
    }
  }

  await admin.from('admin_audit_logs').insert({
    actor_user_id: params.adminUserId,
    action: !wasPaid ? 'cancel_order' : isFullRefund ? 'full_refund_order' : 'partial_refund_order',
    target_table: 'orders',
    target_id: order.id,
    detail: {
      merchant_uid: order.merchant_uid,
      reason: params.reason,
      refund_amount: requestedAmount,
      cumulative_refunded: nextCumulativeRefunded,
      total_amount: totalAmount,
      revoke_entitlements: shouldRevoke,
      is_full_refund: isFullRefund,
    },
  });

  return {
    ok: true as const,
    alreadyProcessed: false,
    status: !wasPaid ? 'cancelled' : isFullRefund ? 'refunded' : 'partial_refunded',
    refundAmount: requestedAmount,
    cumulativeRefunded: nextCumulativeRefunded,
    remainingRefundable: Math.max(0, totalAmount - nextCumulativeRefunded),
  };
}
