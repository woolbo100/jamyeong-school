if (typeof window !== 'undefined') {
  throw new Error('src/lib/server/payment-config must only be used on the server');
}

/**
 * 명시적으로 SERVER_PAYMENT_ENABLED=true가 설정된 경우에만 신규 주문/결제를 허용합니다.
 */
export function isServerPaymentEnabled(): boolean {
  return process.env.SERVER_PAYMENT_ENABLED === 'true';
}

/**
 * 명시적으로 PORTONE_TEST_MODE=false가 설정되기 전까지는 항상 테스트 모드로 동작합니다.
 */
export function isPortOneTestMode(): boolean {
  return process.env.PORTONE_TEST_MODE !== 'false';
}

export function getPaymentMaintenanceResponse() {
  return {
    ok: false as const,
    code: 'PAYMENT_MAINTENANCE',
    message: '현재 결제 시스템 점검 중으로 신규 주문 및 결제가 일시 중단되었습니다.',
  };
}
