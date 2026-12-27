-- ============================================================================
-- 자명스쿨 Phase 1-A (Day 1) — 001: 판매·결제·쿠폰·추천인·이메일·자료전달 통합 스키마
-- 주의: 승인 전 운영 DB 직접 실행 금지 (로컬 검토 및 승인 후 적용)
-- 기존 자명스쿨 4개 테이블(profiles, free_class_applications, jamyung_resources,
-- jamyung_resource_downloads) 및 코인 13개 테이블은 보존·비충돌 구조로 설계됨.
-- ============================================================================

BEGIN;

-- ----------------------------------------------------------------------------
-- 1. profiles 최소 확장 (기존 데이터 보존)
-- ----------------------------------------------------------------------------
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS phone TEXT,
  ADD COLUMN IF NOT EXISTS marketing_agreed BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS marketing_agreed_at TIMESTAMPTZ;

-- ----------------------------------------------------------------------------
-- 2. 상품 카탈로그 (강의 · 원데이 · 전자책 · 제작도구 · 묶음)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL CHECK (char_length(btrim(name)) BETWEEN 1 AND 160),
  short_description TEXT,
  product_type TEXT NOT NULL
    CHECK (product_type IN ('course', 'oneday', 'digital_ebook', 'digital_tool', 'bundle', 'physical')),
  category TEXT,
  base_price INTEGER NOT NULL CHECK (base_price >= 0),
  sale_price INTEGER CHECK (sale_price IS NULL OR sale_price >= 0),
  sale_starts_at TIMESTAMPTZ,
  sale_ends_at TIMESTAMPTZ,
  thumbnail_url TEXT,
  detail_url TEXT,
  is_active BOOLEAN NOT NULL DEFAULT true,
  is_featured BOOLEAN NOT NULL DEFAULT false,
  sort_order INTEGER NOT NULL DEFAULT 100,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_products_type_active ON public.products (product_type, is_active, sort_order);

CREATE TABLE IF NOT EXISTS public.product_options (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  price_delta INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT true,
  sort_order INTEGER NOT NULL DEFAULT 100,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.product_addons (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  addon_product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  discount_price INTEGER CHECK (discount_price IS NULL OR discount_price >= 0),
  is_active BOOLEAN NOT NULL DEFAULT true,
  sort_order INTEGER NOT NULL DEFAULT 100,
  UNIQUE (product_id, addon_product_id)
);

CREATE TABLE IF NOT EXISTS public.product_bundle_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  bundle_product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  item_product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  quantity INTEGER NOT NULL DEFAULT 1 CHECK (quantity > 0),
  UNIQUE (bundle_product_id, item_product_id)
);

-- ----------------------------------------------------------------------------
-- 3. 입금 계좌 설정 (무통장입금)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.bank_accounts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  bank_name TEXT NOT NULL,
  account_number TEXT NOT NULL,
  account_holder TEXT NOT NULL,
  is_default BOOLEAN NOT NULL DEFAULT false,
  is_active BOOLEAN NOT NULL DEFAULT true,
  sort_order INTEGER NOT NULL DEFAULT 100,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ----------------------------------------------------------------------------
-- 4. 쿠폰 시스템 (coupons, user_coupons, coupon_redemptions)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.coupons (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL CHECK (char_length(btrim(name)) BETWEEN 1 AND 120),
  code TEXT,
  description TEXT,
  discount_type TEXT NOT NULL CHECK (discount_type IN ('fixed', 'percent')),
  discount_value INTEGER NOT NULL CHECK (discount_value > 0),
  max_discount_amount INTEGER CHECK (max_discount_amount IS NULL OR max_discount_amount > 0),
  min_order_amount INTEGER NOT NULL DEFAULT 0 CHECK (min_order_amount >= 0),
  issue_type TEXT NOT NULL CHECK (issue_type IN ('code', 'signup_auto', 'first_purchase', 'repurchase', 'direct', 'oneday_benefit')),
  target_audience TEXT NOT NULL DEFAULT 'member' CHECK (target_audience IN ('member', 'all')),
  apply_scope TEXT NOT NULL DEFAULT 'all' CHECK (apply_scope IN ('all', 'products', 'product_types')),
  applicable_product_ids UUID[] NOT NULL DEFAULT ARRAY[]::uuid[],
  applicable_product_types TEXT[] NOT NULL DEFAULT ARRAY[]::text[],
  allow_sale_overlap BOOLEAN NOT NULL DEFAULT false,
  total_quantity INTEGER CHECK (total_quantity IS NULL OR total_quantity > 0),
  per_user_limit INTEGER NOT NULL DEFAULT 1 CHECK (per_user_limit > 0),
  validity_type TEXT NOT NULL DEFAULT 'fixed_period' CHECK (validity_type IN ('fixed_period', 'days_after_issue')),
  starts_at TIMESTAMPTZ,
  ends_at TIMESTAMPTZ,
  valid_days INTEGER CHECK (valid_days IS NULL OR valid_days > 0),
  restore_on_full_cancel BOOLEAN NOT NULL DEFAULT true,
  is_active BOOLEAN NOT NULL DEFAULT true,
  is_archived BOOLEAN NOT NULL DEFAULT false,
  created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT chk_jm_coupons_percent CHECK (discount_type <> 'percent' OR (discount_value BETWEEN 1 AND 100))
);

CREATE UNIQUE INDEX IF NOT EXISTS uq_coupons_code_upper
  ON public.coupons (upper(btrim(code)))
  WHERE code IS NOT NULL AND btrim(code) <> '';

-- ----------------------------------------------------------------------------
-- 5. 주문 및 결제 코어 (orders, order_items, payments, webhooks, claims)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  merchant_uid TEXT UNIQUE NOT NULL,
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  buyer_name TEXT NOT NULL,
  buyer_email TEXT NOT NULL,
  buyer_phone TEXT,
  order_status TEXT NOT NULL DEFAULT 'pending'
    CHECK (order_status IN ('pending', 'paid', 'preparing', 'completed', 'cancelled', 'refunded')),
  payment_status TEXT NOT NULL DEFAULT '결제대기'
    CHECK (payment_status IN ('결제대기', '결제완료', '결제실패', '환불완료', '취소완료')),
  payment_method TEXT CHECK (payment_method IS NULL OR payment_method IN ('card', 'easy_pay', 'bank_transfer_manual')),
  subtotal_amount INTEGER NOT NULL DEFAULT 0 CHECK (subtotal_amount >= 0),
  discount_amount INTEGER NOT NULL DEFAULT 0 CHECK (discount_amount >= 0),
  total_amount INTEGER NOT NULL DEFAULT 0 CHECK (total_amount >= 0),
  coupon_id UUID REFERENCES public.coupons(id) ON DELETE SET NULL,
  coupon_snapshot JSONB,
  affiliate_code TEXT,
  bank_name TEXT,
  bank_account TEXT,
  account_holder TEXT,
  depositor_name TEXT,
  is_test BOOLEAN NOT NULL DEFAULT true,
  paid_at TIMESTAMPTZ,
  cancelled_at TIMESTAMPTZ,
  refunded_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT chk_orders_total_math CHECK (total_amount = GREATEST(0, subtotal_amount - discount_amount))
);

CREATE INDEX IF NOT EXISTS idx_orders_user_id ON public.orders (user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_orders_buyer_email ON public.orders (buyer_email);
CREATE INDEX IF NOT EXISTS idx_orders_status ON public.orders (order_status, payment_status, created_at DESC);

-- 직접 UPDATE로 결제금액/상태 위변조 방지 트리거 (service_role 또는 검증된 RPC만 허용)
CREATE OR REPLACE FUNCTION public.guard_orders_payment_fields()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
BEGIN
  IF current_setting('role', true) = 'service_role'
     OR current_setting('app.allow_payment_mutation', true) = 'on' THEN
    RETURN NEW;
  END IF;

  IF NEW.payment_status IS DISTINCT FROM OLD.payment_status
     OR NEW.order_status IS DISTINCT FROM OLD.order_status
     OR NEW.user_id IS DISTINCT FROM OLD.user_id
     OR NEW.is_test IS DISTINCT FROM OLD.is_test
     OR NEW.total_amount IS DISTINCT FROM OLD.total_amount
     OR NEW.subtotal_amount IS DISTINCT FROM OLD.subtotal_amount
     OR NEW.discount_amount IS DISTINCT FROM OLD.discount_amount
     OR NEW.merchant_uid IS DISTINCT FROM OLD.merchant_uid THEN
    RAISE EXCEPTION 'Direct modification of payment, order_status, user_id, or amount fields is prohibited';
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_guard_orders_payment_fields ON public.orders;
CREATE TRIGGER trg_guard_orders_payment_fields
  BEFORE UPDATE ON public.orders
  FOR EACH ROW EXECUTE FUNCTION public.guard_orders_payment_fields();

CREATE TABLE IF NOT EXISTS public.order_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  product_id UUID REFERENCES public.products(id) ON DELETE SET NULL,
  product_slug TEXT,
  product_name TEXT NOT NULL,
  product_type TEXT NOT NULL,
  option_name TEXT,
  unit_price INTEGER NOT NULL CHECK (unit_price >= 0),
  quantity INTEGER NOT NULL DEFAULT 1 CHECK (quantity > 0),
  discount_amount INTEGER NOT NULL DEFAULT 0 CHECK (discount_amount >= 0),
  line_total INTEGER NOT NULL CHECK (line_total >= 0),
  bundle_snapshot JSONB,
  fulfillment_status TEXT NOT NULL DEFAULT 'pending'
    CHECK (fulfillment_status IN ('pending', 'ready', 'sent', 'revoked')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_order_items_order_id ON public.order_items (order_id);

CREATE TABLE IF NOT EXISTS public.payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  provider TEXT NOT NULL DEFAULT 'portone_v1',
  imp_uid TEXT UNIQUE,
  merchant_uid TEXT NOT NULL,
  amount INTEGER NOT NULL CHECK (amount >= 0),
  cancel_amount INTEGER NOT NULL DEFAULT 0 CHECK (cancel_amount >= 0),
  status TEXT NOT NULL,
  pay_method TEXT,
  pg_provider TEXT,
  is_sandbox BOOLEAN NOT NULL DEFAULT true,
  raw_meta JSONB NOT NULL DEFAULT '{}'::jsonb,
  paid_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.payment_webhook_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  provider TEXT NOT NULL DEFAULT 'portone_v1',
  dedupe_key TEXT UNIQUE NOT NULL,
  imp_uid TEXT,
  merchant_uid TEXT,
  status TEXT NOT NULL DEFAULT 'received' CHECK (status IN ('received', 'processing', 'processed', 'failed')),
  payload JSONB NOT NULL DEFAULT '{}'::jsonb,
  error_message TEXT,
  processed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.order_security_meta (
  order_id UUID PRIMARY KEY REFERENCES public.orders(id) ON DELETE CASCADE,
  guest_lookup_hash TEXT,
  expected_amount INTEGER NOT NULL CHECK (expected_amount >= 0),
  client_ip_hash TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.order_claim_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  claim_type TEXT NOT NULL CHECK (claim_type IN ('cancel', 'refund')),
  reason TEXT NOT NULL,
  refund_bank_name TEXT,
  refund_account_number TEXT,
  refund_account_holder TEXT,
  status TEXT NOT NULL DEFAULT 'requested' CHECK (status IN ('requested', 'reviewing', 'approved', 'rejected', 'completed')),
  admin_note TEXT,
  processed_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  processed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 회원 보유 쿠폰 & 사용 이력 (orders 생성 이후 FK 연결)
CREATE TABLE IF NOT EXISTS public.user_coupons (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  coupon_id UUID NOT NULL REFERENCES public.coupons(id) ON DELETE RESTRICT,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  issue_source TEXT NOT NULL DEFAULT 'direct'
    CHECK (issue_source IN ('signup_auto', 'direct', 'repurchase', 'campaign', 'code_claim', 'oneday_benefit')),
  status TEXT NOT NULL DEFAULT 'available'
    CHECK (status IN ('available', 'reserved', 'used', 'expired', 'revoked')),
  issued_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  expires_at TIMESTAMPTZ,
  reserved_order_id UUID REFERENCES public.orders(id) ON DELETE SET NULL,
  used_order_id UUID REFERENCES public.orders(id) ON DELETE SET NULL,
  used_at TIMESTAMPTZ,
  restored_at TIMESTAMPTZ,
  issued_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  memo TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_user_coupons_user ON public.user_coupons (user_id, status);

CREATE TABLE IF NOT EXISTS public.coupon_redemptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  coupon_id UUID NOT NULL REFERENCES public.coupons(id) ON DELETE RESTRICT,
  user_coupon_id UUID REFERENCES public.user_coupons(id) ON DELETE SET NULL,
  order_id UUID NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  discount_amount INTEGER NOT NULL CHECK (discount_amount >= 0),
  status TEXT NOT NULL DEFAULT 'reserved' CHECK (status IN ('reserved', 'applied', 'released', 'restored')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ----------------------------------------------------------------------------
-- 6. 디지털 권한 · 강의자료/도구 파일 슬롯 · 다운로드 로그
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.user_entitlements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  order_id UUID REFERENCES public.orders(id) ON DELETE SET NULL,
  product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  entitlement_type TEXT NOT NULL CHECK (entitlement_type IN ('digital_ebook', 'digital_tool', 'course', 'oneday')),
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'expired', 'revoked')),
  granted_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  expires_at TIMESTAMPTZ,
  revoked_at TIMESTAMPTZ,
  UNIQUE (user_id, product_id, order_id)
);

CREATE INDEX IF NOT EXISTS idx_user_entitlements_user ON public.user_entitlements (user_id, status);

CREATE TABLE IF NOT EXISTS public.delivery_assets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  asset_kind TEXT NOT NULL DEFAULT 'material' CHECK (asset_kind IN ('ebook_pdf', 'material', 'tool_kit', 'worksheet')),
  display_name TEXT NOT NULL CHECK (char_length(btrim(display_name)) BETWEEN 1 AND 120),
  sort_order INTEGER NOT NULL DEFAULT 100,
  is_active BOOLEAN NOT NULL DEFAULT true,
  current_version_no INTEGER NOT NULL DEFAULT 0,
  storage_bucket TEXT NOT NULL DEFAULT 'jamyung-resources',
  storage_path TEXT,
  file_ext TEXT,
  mime_type TEXT,
  file_size_bytes BIGINT,
  uploaded_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  uploaded_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.delivery_asset_versions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  asset_id UUID NOT NULL REFERENCES public.delivery_assets(id) ON DELETE CASCADE,
  version_no INTEGER NOT NULL CHECK (version_no >= 1),
  storage_bucket TEXT NOT NULL DEFAULT 'jamyung-resources',
  storage_path TEXT NOT NULL,
  file_ext TEXT NOT NULL,
  mime_type TEXT NOT NULL,
  file_size_bytes BIGINT NOT NULL CHECK (file_size_bytes > 0),
  file_sha256 TEXT NOT NULL,
  uploaded_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  uploaded_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  note TEXT,
  UNIQUE (asset_id, version_no)
);

CREATE TABLE IF NOT EXISTS public.download_link_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  order_id UUID REFERENCES public.orders(id) ON DELETE SET NULL,
  asset_id UUID REFERENCES public.delivery_assets(id) ON DELETE SET NULL,
  downloaded_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ----------------------------------------------------------------------------
-- 7. 추천인·파트너(Affiliate) 관리
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.affiliate_settings (
  id INTEGER PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  default_commission_rate NUMERIC(5,2) NOT NULL DEFAULT 10.00,
  attribution_window_days INTEGER NOT NULL DEFAULT 30,
  is_enabled BOOLEAN NOT NULL DEFAULT true,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

INSERT INTO public.affiliate_settings (id) VALUES (1) ON CONFLICT (id) DO NOTHING;

CREATE TABLE IF NOT EXISTS public.affiliate_partners (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  partner_code TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  email TEXT,
  commission_rate NUMERIC(5,2) NOT NULL DEFAULT 10.00,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'paused', 'terminated')),
  bank_name TEXT,
  bank_account TEXT,
  account_holder TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.affiliate_clicks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  partner_id UUID NOT NULL REFERENCES public.affiliate_partners(id) ON DELETE CASCADE,
  landing_path TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.affiliate_order_commissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  partner_id UUID NOT NULL REFERENCES public.affiliate_partners(id) ON DELETE RESTRICT,
  order_id UUID UNIQUE NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  order_amount INTEGER NOT NULL CHECK (order_amount >= 0),
  commission_rate NUMERIC(5,2) NOT NULL,
  commission_amount INTEGER NOT NULL CHECK (commission_amount >= 0),
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'settled', 'cancelled')),
  settled_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ----------------------------------------------------------------------------
-- 8. 이메일 Outbox 큐 & 관리자 감사 로그
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.email_outbox (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  template_key TEXT NOT NULL,
  to_email TEXT NOT NULL,
  subject TEXT NOT NULL,
  payload JSONB NOT NULL DEFAULT '{}'::jsonb,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'processing', 'sent', 'failed', 'cancelled')),
  retry_count INTEGER NOT NULL DEFAULT 0,
  max_retries INTEGER NOT NULL DEFAULT 5,
  next_retry_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  provider_message_id TEXT,
  last_error TEXT,
  sent_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_email_outbox_pending ON public.email_outbox (status, next_retry_at);

CREATE TABLE IF NOT EXISTS public.admin_audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  action TEXT NOT NULL,
  target_table TEXT NOT NULL,
  target_id TEXT,
  detail JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ----------------------------------------------------------------------------
-- 9. RLS (Row Level Security) 최소 권한 일괄 적용
-- ----------------------------------------------------------------------------
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_options ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_addons ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_bundle_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bank_accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.coupons ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payment_webhook_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_security_meta ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_claim_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_coupons ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.coupon_redemptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_entitlements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.delivery_assets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.delivery_asset_versions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.download_link_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.affiliate_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.affiliate_partners ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.affiliate_clicks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.affiliate_order_commissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.email_outbox ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_audit_logs ENABLE ROW LEVEL SECURITY;

-- 공개 카탈로그 조회 (활성 상품만)
DROP POLICY IF EXISTS "products_public_select" ON public.products;
CREATE POLICY "products_public_select" ON public.products
  FOR SELECT USING (is_active = true OR public.is_admin());

DROP POLICY IF EXISTS "products_admin_all" ON public.products;
CREATE POLICY "products_admin_all" ON public.products
  FOR ALL TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());

-- 회원 본인 주문/수강권/쿠폰/클레임 조회
DROP POLICY IF EXISTS "orders_owner_or_admin_select" ON public.orders;
CREATE POLICY "orders_owner_or_admin_select" ON public.orders
  FOR SELECT TO authenticated USING (auth.uid() = user_id OR public.is_admin());

DROP POLICY IF EXISTS "order_items_owner_or_admin_select" ON public.order_items;
CREATE POLICY "order_items_owner_or_admin_select" ON public.order_items
  FOR SELECT TO authenticated USING (
    public.is_admin() OR EXISTS (
      SELECT 1 FROM public.orders o WHERE o.id = order_id AND o.user_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "user_entitlements_owner_or_admin_select" ON public.user_entitlements;
CREATE POLICY "user_entitlements_owner_or_admin_select" ON public.user_entitlements
  FOR SELECT TO authenticated USING (auth.uid() = user_id OR public.is_admin());

DROP POLICY IF EXISTS "user_coupons_owner_or_admin_select" ON public.user_coupons;
CREATE POLICY "user_coupons_owner_or_admin_select" ON public.user_coupons
  FOR SELECT TO authenticated USING (auth.uid() = user_id OR public.is_admin());

DROP POLICY IF EXISTS "order_claims_owner_or_admin_select" ON public.order_claim_requests;
CREATE POLICY "order_claims_owner_or_admin_select" ON public.order_claim_requests
  FOR SELECT TO authenticated USING (auth.uid() = user_id OR public.is_admin());

-- 관리자 전용 테이블 조회/관리 정책 (service_role은 RLS 자동 우회)
DROP POLICY IF EXISTS "bank_accounts_admin_all" ON public.bank_accounts;
CREATE POLICY "bank_accounts_admin_all" ON public.bank_accounts
  FOR ALL TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "coupons_admin_all" ON public.coupons;
CREATE POLICY "coupons_admin_all" ON public.coupons
  FOR ALL TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "delivery_assets_admin_all" ON public.delivery_assets;
CREATE POLICY "delivery_assets_admin_all" ON public.delivery_assets
  FOR ALL TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "affiliate_partners_admin_all" ON public.affiliate_partners;
CREATE POLICY "affiliate_partners_admin_all" ON public.affiliate_partners
  FOR ALL TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "affiliate_commissions_admin_all" ON public.affiliate_order_commissions;
CREATE POLICY "affiliate_commissions_admin_all" ON public.affiliate_order_commissions
  FOR ALL TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "admin_audit_logs_admin_select" ON public.admin_audit_logs;
CREATE POLICY "admin_audit_logs_admin_select" ON public.admin_audit_logs
  FOR SELECT TO authenticated USING (public.is_admin());

COMMIT;
