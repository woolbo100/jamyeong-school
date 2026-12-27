-- ============================================================================
-- 자명스쿨 Phase 1-A 긴급 롤백 스크립트
-- 주의: Phase 1에서 새로 추가할 테이블/함수만 제거하며,
-- 기존 자명스쿨 4개 테이블(profiles, free_class_applications, jamyung_resources,
-- jamyung_resource_downloads) 및 코인 13개 테이블은 전혀 삭제하지 않습니다.
-- ============================================================================

BEGIN;

-- 1. 교육/LMS 테이블 및 헬퍼 함수 제거 (역순)
DROP TABLE IF EXISTS public.oneday_attendance_logs CASCADE;
DROP TABLE IF EXISTS public.oneday_attendance_benefits CASCADE;
DROP TABLE IF EXISTS public.makeup_grants CASCADE;
DROP TABLE IF EXISTS public.lesson_progress CASCADE;
DROP TABLE IF EXISTS public.course_lessons CASCADE;
DROP TABLE IF EXISTS public.course_modules CASCADE;
DROP TABLE IF EXISTS public.course_enrollments CASCADE;
DROP TABLE IF EXISTS public.course_cohorts CASCADE;
DROP FUNCTION IF EXISTS public.has_cohort_access(UUID);

-- 2. 판매/결제/쿠폰/추천인/이메일 테이블 및 트리거 제거 (역순)
DROP TABLE IF EXISTS public.admin_audit_logs CASCADE;
DROP TABLE IF EXISTS public.email_outbox CASCADE;
DROP TABLE IF EXISTS public.affiliate_order_commissions CASCADE;
DROP TABLE IF EXISTS public.affiliate_clicks CASCADE;
DROP TABLE IF EXISTS public.affiliate_partners CASCADE;
DROP TABLE IF EXISTS public.affiliate_settings CASCADE;
DROP TABLE IF EXISTS public.download_link_logs CASCADE;
DROP TABLE IF EXISTS public.delivery_asset_versions CASCADE;
DROP TABLE IF EXISTS public.delivery_assets CASCADE;
DROP TABLE IF EXISTS public.user_entitlements CASCADE;
DROP TABLE IF EXISTS public.coupon_redemptions CASCADE;
DROP TABLE IF EXISTS public.user_coupons CASCADE;
DROP TABLE IF EXISTS public.order_claim_requests CASCADE;
DROP TABLE IF EXISTS public.order_security_meta CASCADE;
DROP TABLE IF EXISTS public.payment_webhook_events CASCADE;
DROP TABLE IF EXISTS public.payments CASCADE;
DROP TABLE IF EXISTS public.order_items CASCADE;
DROP TRIGGER IF EXISTS trg_guard_orders_payment_fields ON public.orders;
DROP FUNCTION IF EXISTS public.guard_orders_payment_fields();
DROP TABLE IF EXISTS public.orders CASCADE;
DROP TABLE IF EXISTS public.coupons CASCADE;
DROP TABLE IF EXISTS public.bank_accounts CASCADE;
DROP TABLE IF EXISTS public.product_bundle_items CASCADE;
DROP TABLE IF EXISTS public.product_addons CASCADE;
DROP TABLE IF EXISTS public.product_options CASCADE;
DROP TABLE IF EXISTS public.products CASCADE;

-- profiles 확장 컬럼은 기존 데이터 보존을 위해 유지(필요 시 수동 제거)
COMMIT;
