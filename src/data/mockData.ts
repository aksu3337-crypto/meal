/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Meal } from '../types';
import { getWeekDates, formatDateKey, getKoreanDayOfWeek } from '../utils/dateUtils';

// 요일별 베이스 메뉴 정의 (중식, 석식)
const BASE_LUNCH_TEMPLATES = [
  {
    // 월요일
    title: '정성 가득 식습관 개선 식단',
    recommendMenuName: '치즈돈까스 정식',
    dishes: ['친환경현미밥', '쇠고기미역국', '치즈돈까스 정식', '매콤돈육강정', '숙주미나리무침', '배추김치'],
    totalCalories: 845,
    nutrition: { kcal: 845, protein: 28, carbs: 110, fat: 22 },
    allergens: ['대두', '밀', '쇠고기', '돼지고기', '우유', '난류'],
    heroImage: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCuhJEWTyMHnDN30_VALol1lOsKcQTOS4-Np2pw8ZkFh-p9tOWWaQ8hRYerZLAcxXyW_HyRmXTVl6CmvS2f-hQ_VL9QhAks77ihGMT83ork1jJQ-rQWC87Xq2Hq7Z6LxsPqxtaFK2fOdI2-QDkWYrr4OKAYm9RqodBD8MSRtWpqhvBwV7wLpa-Y6OiXo6pcudqowwZ-zl7hxEBPRtsgIIYpGamdIzjn9JsCrC60irr6gCJR7E4dttNoE83M-lo1yVMsWBRYPEp-QdU'
  },
  {
    // 화요일
    title: '전통의 맛 가득 보양 식단',
    recommendMenuName: '전통 한방 갈비찜',
    dishes: ['영양기장밥', '시원한 닭개장', '한방돼지갈비찜', '알록달록 감자채볶음', '아삭깍두기', '골드키위'],
    totalCalories: 810,
    nutrition: { kcal: 810, protein: 32, carbs: 102, fat: 18 },
    allergens: ['대두', '밀', '돼지고기', '닭고기'],
    heroImage: 'https://images.unsplash.com/photo-1541832676-9b763b0239ab?q=80&w=1080&auto=format&fit=crop'
  },
  {
    // 수요일요일 - 치킨마요 세트
    title: '수요 미식 맛집 스페셜 식단',
    recommendMenuName: '수제 치킨마요 덮밥',
    dishes: ['치킨마요덮밥', '가쓰오우동(미니)', '매콤국물떡볶이', '깍두기', '짜먹는 구슬 요구르트'],
    totalCalories: 850,
    nutrition: { kcal: 850, protein: 26, carbs: 120, fat: 17 },
    allergens: ['난류', '우유', '대두', '밀', '닭고기'],
    heroImage: 'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?q=80&w=1080&auto=format&fit=crop'
  },
  {
    // 목요일
    title: '매콤달콤 든든 영양 식단',
    recommendMenuName: '춘천 닭갈비 덮밥',
    dishes: ['현미가득쌀밥', '구수한 들깨수제비국', '매콤닭갈비볶음', '바삭 감자전', '배추김치', '방울토마토'],
    totalCalories: 830,
    nutrition: { kcal: 830, protein: 30, carbs: 108, fat: 16 },
    allergens: ['대두', '밀', '닭고기'],
    heroImage: 'https://images.unsplash.com/photo-1627308595229-7830a5c91f9f?q=80&w=1080&auto=format&fit=crop'
  },
  {
    // 금요일 - 치즈버거 세트
    title: '금주의 행복 치팅데이 특식',
    recommendMenuName: '수제 더블치즈버거',
    dishes: ['치즈버거 정식(통곡물빵)', '크리스피 감자튀김', '새콤 콘버터샐러드', '친환경 방울토마토', '감귤쥬스'],
    totalCalories: 895,
    nutrition: { kcal: 895, protein: 35, carbs: 110, fat: 28 },
    allergens: ['난류', '우유', '대두', '밀', '쇠고기'],
    heroImage: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?q=80&w=1080&auto=format&fit=crop'
  }
];

const BASE_DINNER_TEMPLATES = [
  {
    // 월요일
    title: '든든한 저녁 한 그릇',
    recommendMenuName: '참치마요 덮밥',
    dishes: ['참치마요덮밥', '미니우동', '단무지무침', '배추김치', '맛있는 요구르트'],
    totalCalories: 720,
    nutrition: { kcal: 720, protein: 17, carbs: 90, fat: 15 },
    allergens: ['난류', '우유', '대두', '밀']
  },
  {
    // 화요일
    title: '중식 명당 짬뽕 스페셜',
    recommendMenuName: '차돌박이 짬뽕',
    dishes: ['미니쌀밥', '진한 차돌짬뽕', '수제 찹쌀탕수육', '아삭 단무지', '짜먹는 젤리'],
    totalCalories: 790,
    nutrition: { kcal: 790, protein: 24, carbs: 115, fat: 19 },
    allergens: ['대두', '밀', '돼지고기', '쇠고기']
  },
  {
    // 수요일
    title: '인기 분식 덮밥',
    recommendMenuName: '짭조름 스팸마요 덮밥',
    dishes: ['스팸마요덮밥', '맑은 오묵어묵국', '매콤 국물떡볶이', '깍두기', '짜요짜요 요거트'],
    totalCalories: 710,
    nutrition: { kcal: 710, protein: 18, carbs: 98, fat: 14 },
    allergens: ['난류', '우유', '대두', '돼지고기']
  },
  {
    // 목요일
    title: '한국인의 소울푸드 식탁',
    recommendMenuName: '계란후라이 김치볶음밥',
    dishes: ['스팸김치볶음밥', '촉촉 계란후라이', '가쓰오 장국', '오그라기 무말랭이', '아쿠르트'],
    totalCalories: 680,
    nutrition: { kcal: 680, protein: 15, carbs: 95, fat: 12 },
    allergens: ['난류', '대두', '돼지고기']
  },
  {
    // 금요일
    title: '아시안 퓨전 디너',
    recommendMenuName: '마파두부 덮밥',
    dishes: ['간편 마파두부덮밥', '구수한 계란국', '바삭 바삭 군만두', '깍두기', '청포도 요구르트'],
    totalCalories: 700,
    nutrition: { kcal: 700, protein: 20, carbs: 100, fat: 13 },
    allergens: ['난류', '대두', '밀', '돼지고기']
  }
];

/**
 * 앱이 실행된 현재 날짜가 속한 주의 월요일~금요일 식단을 자동으로 생성합니다.
 * 최소 5일치 이상의 데이터를 동적으로 생성해 NEIS 연동도 가능하도록 YYYYMMDD 형식을 매핑합니다.
 */
export function generateWeeklyMeals(referenceDate: Date): Meal[] {
  const weekDates = getWeekDates(referenceDate);
  const meals: Meal[] = [];

  weekDates.forEach((date, index) => {
    // index: 0(월) ~ 4(금)
    const formattedDate = date.toISOString().split('T')[0]; // "YYYY-MM-DD"
    const dateKey = formatDateKey(date);                  // "YYYYMMDD"
    const kstDayOfWeek = getKoreanDayOfWeek(date);

    const lunchBase = BASE_LUNCH_TEMPLATES[index] || BASE_LUNCH_TEMPLATES[0];
    const dinnerBase = BASE_DINNER_TEMPLATES[index] || BASE_DINNER_TEMPLATES[0];

    // 중식 데이터 생성
    const lunchMeal: Meal = {
      id: `${dateKey}-lunch`,
      schoolName: '씨마스고등학교',
      date: formattedDate,
      dateKey: dateKey,
      dayOfWeek: kstDayOfWeek,
      mealType: 'lunch',
      title: lunchBase.title,
      dishes: lunchBase.dishes,
      totalCalories: lunchBase.totalCalories,
      nutrition: lunchBase.nutrition,
      allergens: lunchBase.allergens,
      heroImage: lunchBase.heroImage,
      recommendMenuName: lunchBase.recommendMenuName
    };

    // 석식 데이터 생성
    const dinnerMeal: Meal = {
      id: `${dateKey}-dinner`,
      schoolName: '씨마스고등학교',
      date: formattedDate,
      dateKey: dateKey,
      dayOfWeek: kstDayOfWeek,
      mealType: 'dinner',
      title: dinnerBase.title,
      dishes: dinnerBase.dishes,
      totalCalories: dinnerBase.totalCalories,
      nutrition: dinnerBase.nutrition,
      allergens: dinnerBase.allergens,
      recommendMenuName: dinnerBase.recommendMenuName
    };

    meals.push(lunchMeal, dinnerMeal);
  });

  return meals;
}
