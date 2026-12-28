/**
 * 한국 표준시(Asia/Seoul, UTC+9) 전용 날짜/시간 포맷 및 변환 유틸리티.
 * 서버(UTC)나 브라우저 타임존과 무관하게 모든 일정 입력·조회를 KST 기준으로 통일합니다.
 */

const KST_TZ = 'Asia/Seoul';

function getKstParts(dateInput: Date | string) {
  const d = typeof dateInput === 'string' ? new Date(dateInput) : dateInput;
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: KST_TZ,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).formatToParts(d);

  const map: Record<string, string> = {};
  for (const p of parts) {
    if (p.type !== 'literal') map[p.type] = p.value;
  }
  const hour = map.hour === '24' ? '00' : map.hour;
  return {
    year: Number(map.year),
    month: Number(map.month),
    day: Number(map.day),
    yearStr: map.year,
    monthStr: map.month,
    dayStr: map.day,
    hourStr: hour,
    minuteStr: map.minute,
  };
}

/** 현재 KST 기준 연/월 반환 */
export function getCurrentKstYearMonth(): { year: number; month: number } {
  const p = getKstParts(new Date());
  return { year: p.year, month: p.month };
}

/** 특정 KST 연/월의 UTC ISO 범위 [startIso, endExclusiveIso) 반환 */
export function getKstMonthRangeIso(year: number, month: number): { startIso: string; endExclusiveIso: string } {
  const mm = String(month).padStart(2, '0');
  const nextYear = month === 12 ? year + 1 : year;
  const nextMonth = month === 12 ? 1 : month + 1;
  const nextMm = String(nextMonth).padStart(2, '0');
  return {
    startIso: new Date(`${year}-${mm}-01T00:00:00+09:00`).toISOString(),
    endExclusiveIso: new Date(`${nextYear}-${nextMm}-01T00:00:00+09:00`).toISOString(),
  };
}

/** ISO 문자열을 KST 'YYYY-MM-DD' 날짜 키로 변환 */
export function toKstDateKey(iso: string): string {
  const p = getKstParts(iso);
  return `${p.yearStr}-${p.monthStr}-${p.dayStr}`;
}

/** ISO 문자열을 <input type="datetime-local">용 KST 'YYYY-MM-DDTHH:mm'으로 변환 */
export function isoToKstInputValue(iso: string): string {
  const p = getKstParts(iso);
  return `${p.yearStr}-${p.monthStr}-${p.dayStr}T${p.hourStr}:${p.minuteStr}`;
}

/** <input type="datetime-local"> 값('YYYY-MM-DDTHH:mm')을 KST(+09:00) 기준 ISO로 변환 */
export function kstInputValueToIso(inputVal: string): string {
  const trimmed = inputVal.trim();
  if (!trimmed) return '';
  if (/[Zz]|[+-]\d{2}:\d{2}$/.test(trimmed)) {
    return new Date(trimmed).toISOString();
  }
  const normalized = trimmed.length === 16 ? `${trimmed}:00+09:00` : `${trimmed}+09:00`;
  return new Date(normalized).toISOString();
}

/** ISO 문자열에 일수를 더한 뒤 <input type="datetime-local">용 KST 문자열 반환 (일정 복제용) */
export function shiftKstInputDays(iso: string, addDays: number): string {
  const d = new Date(iso);
  d.setTime(d.getTime() + addDays * 24 * 60 * 60 * 1000);
  return isoToKstInputValue(d.toISOString());
}

/** KST 'HH:mm' 시간 문자열 반환 */
export function formatKstTime(iso: string): string {
  const p = getKstParts(iso);
  return `${p.hourStr}:${p.minuteStr}`;
}

/** KST 'YYYY.MM.DD (요일) HH:mm' 형식 반환 */
export function formatKstFullDateTime(iso: string): string {
  return new Intl.DateTimeFormat('ko-KR', {
    timeZone: KST_TZ,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    weekday: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(new Date(iso));
}
