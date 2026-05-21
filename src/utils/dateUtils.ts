/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * 한국 시간(KST) 기준 오늘 날짜를 반환합니다.
 * 브라우저의 타임존 설정에 관계없이 Asia/Seoul 기준으로 날짜 객체를 생성합니다.
 */
export function getTodayKST(): Date {
  const now = new Date();
  // 한국 시간대로 변환된 시간 문자열을 생성하여 새 Date 객체 반환
  try {
    const formatter = new Intl.DateTimeFormat('en-US', {
      timeZone: 'Asia/Seoul',
      year: 'numeric',
      month: 'numeric',
      day: 'numeric',
      hour: 'numeric',
      minute: 'numeric',
      second: 'numeric',
      hour12: false,
    });
    const parts = formatter.formatToParts(now);
    const dateMap: { [key: string]: number } = {};
    parts.forEach(part => {
      if (part.type !== 'literal') {
        dateMap[part.type] = parseInt(part.value, 10);
      }
    });
    // KST 기준으로 새 날짜 객체 생성
    return new Date(
      dateMap.year,
      dateMap.month - 1,
      dateMap.day,
      dateMap.hour || 0,
      dateMap.minute || 0,
      dateMap.second || 0
    );
  } catch (e) {
    // Intl 에러 시 대체 방법
    const utc = now.getTime() + (now.getTimezoneOffset() * 60000);
    const kstOffset = 9 * 60 * 60000;
    return new Date(utc + kstOffset);
  }
}

/**
 * "5월 15일 금요일" 형식으로 변환합니다.
 */
export function formatKoreanDate(date: Date): string {
  const months = date.getMonth() + 1;
  const days = date.getDate();
  const dayOfWeek = getKoreanDayOfWeek(date);
  return `${months}월 ${days}일 ${dayOfWeek}요일`;
}

/**
 * "YYYYMMDD" 형식으로 변환합니다.
 */
export function formatDateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}${month}${day}`;
}

/**
 * 해당 날짜가 포함된 주의 월요일부터 금요일까지 Date 배열을 반환합니다.
 */
export function getWeekDates(date: Date): Date[] {
  const result: Date[] = [];
  const currentDay = date.getDay(); // 0: 일요일, 1: 월요일, ...
  
  // 월요일과의 일수 차이 계산
  // 일요일(0)인 경우 지난주 월요일로 잡히는 것을 우려하여, 한국 정서상 일요일은 주말이고
  // 한 주의 활성 급식표는 월요일부터 금요일까지이므로, 일요일인 경우 직전 월~금 또는 당일 포함 주말로 관리합니다.
  // 여기서는 월요일을 한 주의 시작으로 인식하게 거리 계산
  const diffToMonday = currentDay === 0 ? -6 : 1 - currentDay;
  
  const monday = new Date(date);
  monday.setDate(date.getDate() + diffToMonday);
  monday.setHours(0, 0, 0, 0);

  for (let i = 0; i < 5; i++) {
    const day = new Date(monday);
    day.setDate(monday.getDate() + i);
    result.push(day);
  }
  return result;
}

/**
 * 해당 날짜의 요일을 한글 요일로 가져옵니다. (ex. "월", "화"...)
 */
export function getKoreanDayOfWeek(date: Date, isShort = false): string {
  const days = ['일', '월', '화', '수', '목', '금', '토'];
  const dayStr = days[date.getDay()];
  return isShort ? dayStr : dayStr;
}

/**
 * 해당 날짜가 몇 월 몇 주차인지 계산합니다. (ex. "5월 3주차")
 * 1일이 주중 요일일 때 주차 계산 공식 적용
 */
export function getWeekOfMonth(date: Date): string {
  const currentMonth = date.getMonth() + 1;
  const targetDate = date.getDate();
  
  // 첫째 날 정보 가져오기
  const firstDay = new Date(date.getFullYear(), date.getMonth(), 1);
  const firstDayOfWeek = firstDay.getDay(); // 0: 일, 1: 월...
  
  // 월요일 시작 기준 주차 계산 (월~일을 한 주로 관리)
  // 1일이 속한 주의 월요일 상태에 따라 오프셋 적용
  const offset = firstDayOfWeek === 0 ? 6 : firstDayOfWeek - 1;
  const week = Math.ceil((targetDate + offset) / 7);
  
  return `${currentMonth}월 ${week}주차`;
}

/**
 * 기본 선택 날짜 지정:
 * 오늘이 평일이면 오늘 반환, 오늘이 토요일/일요일이면 다음 월요일 또는 직전 금요일 반환
 */
export function getDefaultSelectedDate(today: Date): Date {
  const day = today.getDay(); // 0: 일, 6: 토, 1-5: 월-금
  const result = new Date(today);
  
  if (day === 0) {
    // 일요일에는 다음 월요일(+1)
    result.setDate(today.getDate() + 1);
  } else if (day === 6) {
    // 토요일에는 다음 월요일(+2)
    result.setDate(today.getDate() + 2);
  }
  
  return result;
}
