import { createSupabaseAdminClient } from './supabase-admin';

if (typeof window !== 'undefined') {
  throw new Error('src/lib/server/coupon-service must only be used on the server');
}

export interface CouponValidationInput {
  couponCode?: string;
  userCouponId?: string;
  userId?: string | null;
  subtotalAmount: number;
  productIds: string[];
  productTypes: string[];
  hasSaleItem: boolean;
}

export interface CouponValidationResult {
  valid: boolean;
  reason?: string;
  couponId?: string;
  userCouponId?: string;
  couponName?: string;
  discountAmount: number;
  snapshot?: Record<string, unknown>;
}

/**
 * 서버 측 쿠폰 검증 및 할인액 계산.
 * 클라이언트가 보낸 할인 금액은 신뢰하지 않고 DB 규칙으로만 계산합니다.
 */
export async function validateCouponForOrder(
  input: CouponValidationInput
): Promise<CouponValidationResult> {
  const admin = createSupabaseAdminClient();
  const code = (input.couponCode || '').trim().toUpperCase();

  let couponRow: Record<string, unknown> | null = null;
  const resolvedUserCouponId: string | undefined = input.userCouponId;

  if (resolvedUserCouponId) {
    if (!input.userId) {
      return { valid: false, discountAmount: 0, reason: '회원 전용 쿠폰입니다.' };
    }
    const { data: uc, error: ucErr } = await admin
      .from('user_coupons')
      .select('id, status, expires_at, coupon:coupons(*)')
      .eq('id', resolvedUserCouponId)
      .eq('user_id', input.userId)
      .maybeSingle();

    if (ucErr || !uc) {
      return { valid: false, discountAmount: 0, reason: '보유한 쿠폰을 찾을 수 없습니다.' };
    }
    if (uc.status !== 'available') {
      return { valid: false, discountAmount: 0, reason: '이미 사용되었거나 사용할 수 없는 쿠폰입니다.' };
    }
    if (uc.expires_at && new Date(uc.expires_at as string) < new Date()) {
      return { valid: false, discountAmount: 0, reason: '만료된 쿠폰입니다.' };
    }
    couponRow = Array.isArray(uc.coupon) ? uc.coupon[0] : (uc.coupon as Record<string, unknown>);
  } else if (code) {
    const { data: c, error: cErr } = await admin
      .from('coupons')
      .select('*')
      .ilike('code', code)
      .maybeSingle();

    if (cErr || !c) {
      return { valid: false, discountAmount: 0, reason: '유효하지 않은 쿠폰 코드입니다.' };
    }
    couponRow = c as Record<string, unknown>;
  } else {
    return { valid: false, discountAmount: 0, reason: '쿠폰 정보가 없습니다.' };
  }

  if (!couponRow || !couponRow.is_active || couponRow.is_archived) {
    return { valid: false, discountAmount: 0, reason: '현재 사용할 수 없는 쿠폰입니다.' };
  }

  const now = new Date();
  if (couponRow.starts_at && new Date(couponRow.starts_at as string) > now) {
    return { valid: false, discountAmount: 0, reason: '아직 사용 기간이 시작되지 않은 쿠폰입니다.' };
  }
  if (couponRow.ends_at && new Date(couponRow.ends_at as string) < now) {
    return { valid: false, discountAmount: 0, reason: '사용 기간이 종료된 쿠폰입니다.' };
  }

  if (couponRow.target_audience === 'member' && !input.userId) {
    return { valid: false, discountAmount: 0, reason: '로그인 후 사용할 수 있는 쿠폰입니다.' };
  }

  const minAmount = Number(couponRow.min_order_amount || 0);
  if (input.subtotalAmount < minAmount) {
    return {
      valid: false,
      discountAmount: 0,
      reason: `최소 주문 금액(${minAmount.toLocaleString()}원) 이상부터 적용 가능합니다.`,
    };
  }

  if (input.hasSaleItem && !couponRow.allow_sale_overlap) {
    return { valid: false, discountAmount: 0, reason: '할인 중인 상품에는 중복 적용할 수 없습니다.' };
  }

  const applyScope = String(couponRow.apply_scope || 'all');
  if (applyScope === 'products') {
    const allowed = new Set((couponRow.applicable_product_ids as string[]) || []);
    if (!input.productIds.some((id) => allowed.has(id))) {
      return { valid: false, discountAmount: 0, reason: '이 상품에는 적용할 수 없는 쿠폰입니다.' };
    }
  } else if (applyScope === 'product_types') {
    const allowedTypes = new Set((couponRow.applicable_product_types as string[]) || []);
    if (!input.productTypes.some((t) => allowedTypes.has(t))) {
      return { valid: false, discountAmount: 0, reason: '이 상품 유형에는 적용할 수 없는 쿠폰입니다.' };
    }
  }

  // 회원별 사용 한도 확인 (코드 쿠폰 기준)
  if (input.userId && !resolvedUserCouponId) {
    const limit = Number(couponRow.per_user_limit || 1);
    const { count } = await admin
      .from('coupon_redemptions')
      .select('id', { count: 'exact', head: true })
      .eq('coupon_id', couponRow.id as string)
      .eq('user_id', input.userId)
      .in('status', ['reserved', 'applied']);

    if ((count || 0) >= limit) {
      return { valid: false, discountAmount: 0, reason: '이미 최대 사용 횟수에 도달한 쿠폰입니다.' };
    }
  }

  // 할인액 계산
  let discount = 0;
  const discountValue = Number(couponRow.discount_value || 0);
  if (couponRow.discount_type === 'fixed') {
    discount = discountValue;
  } else {
    discount = Math.floor((input.subtotalAmount * discountValue) / 100);
    if (couponRow.max_discount_amount) {
      discount = Math.min(discount, Number(couponRow.max_discount_amount));
    }
  }
  discount = Math.max(0, Math.min(discount, input.subtotalAmount));

  return {
    valid: true,
    couponId: String(couponRow.id),
    userCouponId: resolvedUserCouponId,
    couponName: String(couponRow.name),
    discountAmount: discount,
    snapshot: {
      id: couponRow.id,
      name: couponRow.name,
      code: couponRow.code,
      discount_type: couponRow.discount_type,
      discount_value: couponRow.discount_value,
      discount_amount: discount,
      restore_on_full_cancel: couponRow.restore_on_full_cancel,
    },
  };
}
