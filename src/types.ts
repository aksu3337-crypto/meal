/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Nutrition {
  kcal: number;
  protein: number; // 단백질
  carbs: number;   // 탄수화물
  fat: number;     // 지방
}

export interface Meal {
  id: string;
  schoolName: '씨마스고등학교';
  date: string;       // YYYY-MM-DD
  dateKey: string;    // YYYYMMDD
  dayOfWeek: string;  // 월, 화, 수, 목, 금, 토, 일
  mealType: 'lunch' | 'dinner';
  title: string;      // 식사명
  dishes: string[];   // 식단 요리 목록
  totalCalories: number;
  nutrition: Nutrition;
  allergens: string[]; // 알레르기 성분 정보
  heroImage?: string;  // 홈 화면 추천 메뉴용 고품질 이미지 (옵션)
  recommendMenuName?: string; // 추천 메뉴명 (치즈돈까스 정식 등)
}

export interface ProfileSetting {
  name: string;
  grade: string;
  classRoom: string;
  number: string;
  avatar: string;
  allergyAlertEnabled: boolean;
  selectedAllergies: string[];
  dailyAlertEnabled: boolean;
}
