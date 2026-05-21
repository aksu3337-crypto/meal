/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import { 
  getTodayKST, 
  formatKoreanDate, 
  formatDateKey, 
  getWeekDates, 
  getWeekOfMonth, 
  getDefaultSelectedDate,
  getKoreanDayOfWeek
} from './utils/dateUtils';
import { generateWeeklyMeals } from './data/mockData';
import { Meal, Nutrition, ProfileSetting } from './types';
import { 
  Utensils, 
  Calendar as CalendarIcon, 
  Calculator, 
  User, 
  Bell, 
  ChevronRight, 
  LogOut, 
  Plus, 
  X, 
  Check, 
  AlertTriangle,
  Settings,
  Heart,
  TrendingUp,
  Award,
  CheckCircle2,
  HelpCircle,
  ShieldCheck,
  FileText
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

// 영양계산기 아이템 타입 정의
interface CalculatorItem {
  id: string;
  name: string;
  kcal: number;
  protein: number;
  carbs: number;
  fat: number;
  category: 'rice' | 'soup' | 'side' | 'dessert';
  details: string;
  selected: boolean;
}

export default function App() {
  // 1. 상태 정의
  const [currentTab, setCurrentTab] = useState<'home' | 'calendar' | 'nutrition' | 'profile'>('home');
  
  // 오늘 날짜 계산 (KST 기준)
  const [today, setToday] = useState<Date>(() => getTodayKST());
  
  // 이번 주 급식 데이터 생성 (오늘 날짜 기준)
  const weeklyMeals = useMemo(() => generateWeeklyMeals(today), [today]);
  
  // 식단표 화면에서 선택된 날짜 (기본적으로 오늘이 평일이면 오늘, 주말이면 다음 월요일 또는 직전 금요일)
  const [selectedDate, setSelectedDate] = useState<Date>(() => getDefaultSelectedDate(today));
  
  // 영양계산 화면의 필터 칩 상태 ('all' | 'rice' | 'soup' | 'side' | 'dessert')
  const [calcFilter, setCalcFilter] = useState<'all' | 'rice' | 'soup' | 'side' | 'dessert'>('all');
  
  // 클릭 피드백 토스트/알림들을 위한 상태
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  
  // 프로필 설정 정보 상태
  const [profile, setProfile] = useState<ProfileSetting>({
    name: '김학생',
    grade: '2학년',
    classRoom: '3반',
    number: '15번',
    avatar: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCD7Ed9esPnPZiKyCuUSOzwKhfTeG00STY4W93d0OknjRVzEy65_HuAh5K0r708KbTw-v6PyMrDCPOMzqPgVC3FuxT6nmlOK2MWH_v9kYi3eLoeVpJRb5JD3H-Xj46nw4Aww2L0Fr668tGrHnwi5nuu3UAghRh5y6dJFN8RiCvZEOEd4m_e8c9pon0VyaYDkX5XoMdcPcTBNGrMnyOjz9Jfv_2Pp4GHa26FDzjwQVAWfkAO1cH4rMHubcnMZvEyO2Y7B1y8QSUlKLA',
    allergyAlertEnabled: true,
    selectedAllergies: ['우유', '땅콩'],
    dailyAlertEnabled: true
  });

  // 새로운 알레르기 수동 입력을 위한 인풋 상태
  const [newAllergyInput, setNewAllergyInput] = useState('');
  const [showAllergyModal, setShowAllergyModal] = useState(false);

  // 2. 주말 정보 식별
  const isWeekendValue = useMemo(() => {
    const day = today.getDay();
    return day === 0 || day === 6; // 0: 일요일, 6: 토요일
  }, [today]);

  // 주말 처리 (방식 B 적용): 오늘이 주말인 경우, 다음 급식일인 월요일 식단을 가져와서 "다음 급식일" 배지와 함께 보여줌
  const homeDisplayDate = useMemo(() => {
    if (isWeekendValue) {
      return getDefaultSelectedDate(today); // 다음 월요일 날짜
    }
    return today;
  }, [today, isWeekendValue]);

  // 홈 화면에 렌더링할 중식과 석식 추출 (homeDisplayDate 기준)
  const homeMeals = useMemo(() => {
    const key = formatDateKey(homeDisplayDate);
    const lunch = weeklyMeals.find(m => m.dateKey === key && m.mealType === 'lunch');
    const dinner = weeklyMeals.find(m => m.dateKey === key && m.mealType === 'dinner');
    return { lunch, dinner };
  }, [weeklyMeals, homeDisplayDate]);

  // 식단표 화면에 표시될 주간 월~금 Date 배열
  const weekDatesList = useMemo(() => getWeekDates(today), [today]);

  // 식단표 주간 제목 ("M월 N주차")
  const calendarWeekTitle = useMemo(() => getWeekOfMonth(selectedDate), [selectedDate]);

  // 식단표 화면에서 선택된 날짜의 중식/석식 데이터
  const selectedMealsForDay = useMemo(() => {
    const key = formatDateKey(selectedDate);
    const lunch = weeklyMeals.find(m => m.dateKey === key && m.mealType === 'lunch');
    const dinner = weeklyMeals.find(m => m.dateKey === key && m.mealType === 'dinner');
    return { lunch, dinner };
  }, [weeklyMeals, selectedDate]);

  // 3. 영양 계산기 아이템 상태 관리
  // 오늘 날짜(또는 주말이면 다음 월요일 날짜)의 중식 메뉴 음식을 기반으로 기본 아이템 목록 파싱
  const calcBaseMeal = useMemo(() => {
    const targetDate = isWeekendValue ? getDefaultSelectedDate(today) : today;
    const key = formatDateKey(targetDate);
    return weeklyMeals.find(m => m.dateKey === key && m.mealType === 'lunch') || weeklyMeals[0];
  }, [weeklyMeals, today, isWeekendValue]);

  const [calcItems, setCalcItems] = useState<CalculatorItem[]>([]);

  // calcBaseMeal이 바뀔 때 최초 1회 및 변경 시 계산기 데이터 생성
  useEffect(() => {
    if (!calcBaseMeal) return;
    const count = calcBaseMeal.dishes.length;
    const items: CalculatorItem[] = calcBaseMeal.dishes.map((dish, idx) => {
      let category: 'rice' | 'soup' | 'side' | 'dessert' = 'side';
      let subKcal = Math.round(calcBaseMeal.totalCalories / count);
      
      if (dish.includes('밥') || dish.includes('덮밥') || dish.includes('버거') || dish.includes('식')) {
        category = 'rice';
        subKcal = Math.round(calcBaseMeal.totalCalories * 0.35); // 밥에 조금 더 비중
      } else if (dish.includes('국') || dish.includes('찌개') || dish.includes('탕') || dish.includes('우동') || dish.includes('짬뽕') || dish.includes('국수')) {
        category = 'soup';
        subKcal = Math.round(calcBaseMeal.totalCalories * 0.2);
      } else if (
        dish.includes('요구르트') || 
        dish.includes('주스') || 
        dish.includes('쥬스') || 
        dish.includes('토마토') || 
        dish.includes('키위') || 
        dish.includes('요거트') || 
        dish.includes('야쿠르트') || 
        dish.includes('푸딩') || 
        dish.includes('젤리')
      ) {
        category = 'dessert';
        subKcal = Math.round(calcBaseMeal.totalCalories * 0.08);
      }

      // 비중비율 산출
      const ratio = subKcal / calcBaseMeal.totalCalories;
      const proteinVal = Math.round(calcBaseMeal.nutrition.protein * ratio * 10) / 10;
      const carbsVal = Math.round(calcBaseMeal.nutrition.carbs * ratio * 10) / 10;
      const fatVal = Math.round(calcBaseMeal.nutrition.fat * ratio * 10) / 10;

      let detailString = `${subKcal} kcal`;
      if (category === 'rice') {
        detailString += ` · 탄수화물 ${Math.round(carbsVal)}g`;
      } else if (dish.includes('돼지')) {
        detailString += ` · 돼지고기 함유`;
      } else if (dish.includes('쇠')) {
        detailString += ` · 쇠고기 함유`;
      } else if (dish.includes('치즈')) {
        detailString += ` · 유제품 함유`;
      } else {
        detailString += ` · 웰빙 레시피`;
      }

      return {
        id: `${calcBaseMeal.id}-${dish}-${idx}`,
        name: dish,
        kcal: subKcal,
        protein: proteinVal || 1.5,
        carbs: carbsVal || 5,
        fat: fatVal || 0.5,
        category,
        details: detailString,
        selected: true // 기본적으로 선택됨
      };
    });
    setCalcItems(items);
  }, [calcBaseMeal]);

  // 영양계산 필터링용 아이템
  const filteredCalcItems = useMemo(() => {
    if (calcFilter === 'all') return calcItems;
    return calcItems.filter(item => item.category === calcFilter);
  }, [calcItems, calcFilter]);

  // 선택된 총 영양성분 합계 계산
  const totals = useMemo(() => {
    let kcal = 0;
    let protein = 0;
    let carbs = 0;
    let fat = 0;
    calcItems.forEach(item => {
      if (item.selected) {
        kcal += item.kcal;
        protein += item.protein;
        carbs += item.carbs;
        fat += item.fat;
      }
    });

    // 소수점 한자리 끊기
    return {
      kcal: Math.round(kcal),
      protein: Math.round(protein * 10) / 10,
      carbs: Math.round(carbs * 10) / 10,
      fat: Math.round(fat * 10) / 10
    };
  }, [calcItems]);

  // 일일 권장치 대비 진행율 (고등학생 일일 권장 기준 가상 타겟: 칼로리 2000, 단백질 65g, 탄수화물 150g, 지방 50g)
  const targets = { kcal: 2500, protein: 70, carbs: 300, fat: 60 };
  const targetPercentages = useMemo(() => {
    return {
      protein: Math.min((totals.protein / targets.protein) * 100, 100),
      carbs: Math.min((totals.carbs / targets.carbs) * 100, 100),
      fat: Math.min((totals.fat / targets.fat) * 100, 100)
    };
  }, [totals]);

  // 4. 유틸리티 및 이벤트 헬퍼
  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 2500);
  };

  const handleToggleItem = (id: string) => {
    setCalcItems(prev => prev.map(item => {
      if (item.id === id) {
        return { ...item, selected: !item.selected };
      }
      return item;
    }));
  };

  const handleSaveCalculation = () => {
    showToast('💾 칼로리 계산 결과가 프로필 건강 로그에 저장되었습니다!');
  };

  const handleAddAllergy = () => {
    if (!newAllergyInput.trim()) return;
    if (profile.selectedAllergies.includes(newAllergyInput.trim())) {
      showToast('이미 등록된 알레르기입니다.');
      return;
    }
    setProfile(prev => ({
      ...prev,
      selectedAllergies: [...prev.selectedAllergies, newAllergyInput.trim()]
    }));
    showToast(`📝 알레르기 '${newAllergyInput.trim()}'이(가) 추가되었습니다!`);
    setNewAllergyInput('');
    setShowAllergyModal(false);
  };

  const handleRemoveAllergy = (allergy: string) => {
    setProfile(prev => ({
      ...prev,
      selectedAllergies: prev.selectedAllergies.filter(a => a !== allergy)
    }));
    showToast(`❌ 알레르기 '${allergy}'이(가) 해제되었습니다.`);
  };

  const checkHasAllergy = (dishes: string[]) => {
    if (!profile.allergyAlertEnabled) return [];
    return profile.selectedAllergies.filter(allergy => {
      return dishes.some(dish => dish.includes(allergy));
    });
  };

  return (
    <div id="app-root" className="min-h-screen bg-background text-on-surface flex flex-col items-center">
      
      {/* Toast Notification */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div 
            initial={{ opacity: 0, y: -40, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.9 }}
            className="fixed top-20 z-[100] bg-primary text-on-primary font-bold px-6 py-3 rounded-full shadow-2xl flex items-center gap-2 text-sm text-center"
          >
            <CheckCircle2 size={18} />
            <span>{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="w-full max-w-md bg-background min-h-screen relative pb-32 shadow-sm flex flex-col">
        
        {/* ============================================================== */}
        {/* COMMON APP HEADER                                             */}
        {/* ============================================================== */}
        <header id="app-header" className="bg-background flex justify-between items-center w-full px-5 py-4 sticky top-0 z-50">
          <div className="flex items-center gap-2 select-none" onClick={() => setCurrentTab('home')}>
            <Utensils className="text-primary" size={24} />
            <h1 className="font-brand-bold text-lg text-primary tracking-tight">씨마스고등학교 급식</h1>
          </div>
          <div className="flex items-center gap-2">
            {/* 데모를 위해 오늘 날짜를 가공할 수 있는 히든 설정 버튼 */}
            <button 
              id="header-dev-btn"
              onClick={() => {
                // 특정 테스트 날짜로 즉시 가변 시뮬레이션 지원
                const isAlternative = today.getDate() === 21;
                const newSimDate = isAlternative ? new Date() : new Date('2026-05-21');
                setToday(newSimDate);
                setSelectedDate(getDefaultSelectedDate(newSimDate));
                showToast(`📅 시뮬레이션 날짜 변경: ${formatKoreanDate(newSimDate)}`);
              }}
              title="날짜 시뮬레이션 토글"
              className="p-2 rounded-full hover:bg-surface-container active:scale-95 transition-transform text-on-surface-variant flex items-center justify-center"
            >
              <Settings size={20} />
            </button>
            <button 
              id="header-tab-nav"
              onClick={() => setCurrentTab('profile')}
              className="p-2 rounded-full hover:bg-surface-container active:scale-95 transition-all text-on-surface-variant flex items-center justify-center relative"
            >
              <Bell size={20} />
              <span className="absolute top-1 right-1 w-2 h-2 bg-error rounded-full animate-pulse"></span>
            </button>
          </div>
        </header>

        {/* ============================================================== */}
        {/* MAIN DISPLAY SCENES                                            */}
        {/* ============================================================== */}
        <main id="app-content" className="flex-1 px-5 mt-2 overflow-y-auto">
          <AnimatePresence mode="wait">
            
            {/* 1. 홈 화면 (HOME TAB) */}
            {currentTab === 'home' && (
              <motion.div
                key="home-scene"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.3 }}
                className="space-y-6"
              >
                {/* Hero Meal Recommendation Card */}
                {homeMeals.lunch && (
                  <section id="hero-card" className="relative">
                    <div className="bg-surface-container-lowest rounded-3xl overflow-hidden shadow-[0px_4px_24px_rgba(0,0,0,0.03)] border border-outline-variant/10">
                      
                      {/* Hero Image Section */}
                      <div className="relative h-56 w-full overflow-hidden">
                        <img 
                          className="w-full h-full object-cover transform hover:scale-105 transition-transform duration-700" 
                          src={homeMeals.lunch.heroImage || 'https://lh3.googleusercontent.com/aida-public/AB6AXuCuhJEWTyMHnDN30_VALol1lOsKcQTOS4-Np2pw8ZkFh-p9tOWWaQ8hRYerZLAcxXyW_HyRmXTVl6CmvS2f-hQ_VL9QhAks77ihGMT83ork1jJQ-rQWC87Xq2Hq7Z6LxsPqxtaFK2fOdI2-QDkWYrr4OKAYm9RqodBD8MSRtWpqhvBwV7wLpa-Y6OiXo6pcudqowwZ-zl7hxEBPRtsgIIYpGamdIzjn9JsCrC60irr6gCJR7E4dttNoE83M-lo1yVMsWBRYPEp-QdU'} 
                          alt="치즈돈까스 정식"
                          referrerPolicy="no-referrer"
                        />
                        
                        {/* Status Badges */}
                        <div className="absolute top-4 left-4 flex flex-col gap-2">
                          <span className="bg-primary text-on-primary px-3.5 py-1 rounded-full text-xs font-semibold shadow-md inline-block">
                            오늘의 추천 급식
                          </span>
                          
                          {/* 주말일 경우 다음 급식일 배지 표시 (방식 B) */}
                          {isWeekendValue && (
                            <span className="bg-secondary text-on-secondary px-3.5 py-1 rounded-full text-xs font-semibold shadow-md inline-block border border-secondary-container animate-pulse">
                              📅 다음 급식일 (월) 예고
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Decription */}
                      <div className="p-6">
                        <div className="flex justify-between items-end">
                          <div>
                            {/* 동적 날짜 포맷 적용 (한국 타임존 기준) */}
                            <p className="text-on-surface-variant text-xs font-medium tracking-tight">
                              {formatKoreanDate(homeDisplayDate)}
                            </p>
                            <h2 className="font-brand-bold text-xl text-primary mt-1">
                              {homeMeals.lunch.recommendMenuName || '치즈돈까스 정식'}
                            </h2>
                          </div>
                          <div className="bg-secondary-container text-on-secondary-container px-3 py-1.5 rounded-xl text-xs font-bold font-mono">
                            {homeMeals.lunch.totalCalories} kcal
                          </div>
                        </div>
                      </div>
                    </div>
                  </section>
                )}

                {/* Lunch Section */}
                <section id="home-lunch-section" className="flex flex-col gap-3">
                  <div className="flex items-center justify-between px-1">
                    <div className="flex items-center gap-2">
                      <div className="w-1.5 h-6 bg-primary rounded-full"></div>
                      <h3 className="font-brand-bold text-lg text-on-surface">중식</h3>
                    </div>
                    {homeMeals.lunch && (
                      <span className="text-on-surface-variant font-mono text-sm font-semibold">
                        {homeMeals.lunch.totalCalories} kcal
                      </span>
                    )}
                  </div>

                  {homeMeals.lunch ? (
                    <div className="bg-surface-container-lowest rounded-2xl p-6 shadow-[0px_4px_20px_rgba(0,0,0,0.02)] border border-outline-variant/10">
                      
                      {/* Allergy warns for list */}
                      {checkHasAllergy(homeMeals.lunch.dishes).length > 0 && (
                        <div className="mb-4 bg-error-container/30 border border-error/20 p-3 rounded-xl flex items-start gap-2 text-xs text-error">
                          <AlertTriangle size={16} className="shrink-0 mt-0.5" />
                          <div>
                            <span className="font-bold">알레르기 경고:</span> 내 알레르기 물질({' '}
                            <span className="font-bold">{checkHasAllergy(homeMeals.lunch!.dishes).join(', ')}</span>)이 포함되어 있습니다.
                          </div>
                        </div>
                      )}

                      <ul className="space-y-3 mb-5">
                        {homeMeals.lunch.dishes.map((dish, i) => {
                          const isWarningDish = profile.selectedAllergies.some(a => dish.includes(a)) && profile.allergyAlertEnabled;
                          return (
                            <li key={i} className="flex items-center gap-3 font-sans text-md text-on-surface">
                              <span className={`w-1.5 h-1.5 rounded-full ${isWarningDish ? 'bg-error animate-ping' : 'bg-outline-variant'}`}></span>
                              <span className={isWarningDish ? 'text-error font-medium' : ''}>{dish}</span>
                            </li>
                          );
                        })}
                      </ul>

                      <div className="flex flex-wrap gap-1.5 pt-4 border-t border-outline-variant/20">
                        {homeMeals.lunch.allergens.map((allergy, i) => {
                          const isUserAllergy = profile.selectedAllergies.includes(allergy) && profile.allergyAlertEnabled;
                          return (
                            <span 
                              key={i} 
                              className={`px-2.5 py-1 rounded-full text-xs font-medium tracking-tight ${
                                isUserAllergy 
                                  ? 'bg-error-container text-error border border-error/30' 
                                  : 'bg-surface-container text-on-surface-variant'
                              }`}
                            >
                              {allergy}
                            </span>
                          );
                        })}
                      </div>
                    </div>
                  ) : (
                    <div className="bg-surface-container-lowest text-center py-10 rounded-2xl border border-dashed border-outline-variant">
                      <p className="text-on-surface-variant text-sm">급식 정보가 존재하지 않습니다.</p>
                    </div>
                  )}
                </section>

                {/* Dinner Section */}
                <section id="home-dinner-section" className="flex flex-col gap-3">
                  <div className="flex items-center justify-between px-1">
                    <div className="flex items-center gap-2">
                      <div className="w-1.5 h-6 bg-tertiary rounded-full"></div>
                      <h3 className="font-brand-bold text-lg text-on-surface">석식</h3>
                    </div>
                    {homeMeals.dinner && (
                      <span className="text-on-surface-variant font-mono text-sm font-semibold">
                        {homeMeals.dinner.totalCalories} kcal
                      </span>
                    )}
                  </div>

                  {homeMeals.dinner ? (
                    <div className="bg-surface-container-lowest rounded-2xl p-6 shadow-[0px_4px_20px_rgba(0,0,0,0.02)] border border-outline-variant/10">
                      
                      {/* Allergy warning indicator */}
                      {checkHasAllergy(homeMeals.dinner.dishes).length > 0 && (
                        <div className="mb-4 bg-error-container/30 border border-error/20 p-3 rounded-xl flex items-start gap-2 text-xs text-error">
                          <AlertTriangle size={16} className="shrink-0 mt-0.5" />
                          <div>
                            <span className="font-bold">알레르기 경고:</span> 내 알레르기 물질({' '}
                            <span className="font-bold">{checkHasAllergy(homeMeals.dinner!.dishes).join(', ')}</span>)이 포함되어 있습니다.
                          </div>
                        </div>
                      )}

                      <ul className="space-y-3 mb-5">
                        {homeMeals.dinner.dishes.map((dish, i) => {
                          const isWarningDish = profile.selectedAllergies.some(a => dish.includes(a)) && profile.allergyAlertEnabled;
                          return (
                            <li key={i} className="flex items-center gap-3 font-sans text-md text-on-surface">
                              <span className={`w-1.5 h-1.5 rounded-full ${isWarningDish ? 'bg-error animate-ping' : 'bg-outline-variant'}`}></span>
                              <span className={isWarningDish ? 'text-error font-medium' : ''}>{dish}</span>
                            </li>
                          );
                        })}
                      </ul>

                      <div className="flex flex-wrap gap-1.5 pt-4 border-t border-outline-variant/20">
                        {homeMeals.dinner.allergens.map((allergy, i) => {
                          const isUserAllergy = profile.selectedAllergies.includes(allergy) && profile.allergyAlertEnabled;
                          return (
                            <span 
                              key={i} 
                              className={`px-2.5 py-1 rounded-full text-xs font-medium tracking-tight ${
                                isUserAllergy 
                                  ? 'bg-error-container text-error border border-error/30' 
                                  : 'bg-surface-container text-on-surface-variant'
                              }`}
                            >
                              {allergy}
                            </span>
                          );
                        })}
                      </div>
                    </div>
                  ) : (
                    <div className="bg-surface-container-lowest text-center py-10 rounded-2xl border border-dashed border-outline-variant">
                      <p className="text-on-surface-variant text-sm">급식 정보가 존재하지 않습니다.</p>
                    </div>
                  )}
                </section>

                {/* Additional KST weekend warning card (A & B Hybrid style) */}
                {isWeekendValue && (
                  <div className="bg-surface-container p-5 rounded-2xl border border-outline-variant/30 flex items-center gap-4">
                    <div className="bg-surface-container-lowest p-3 rounded-full text-primary shrink-0">
                      <CalendarIcon size={24} />
                    </div>
                    <div>
                      <h4 className="font-brand-bold text-sm text-primary">토요일/일요일 주말 알림</h4>
                      <p className="text-xs text-on-surface-variant leading-relaxed mt-0.5">
                        오늘은 주말이라 급식 정보가 없습니다. 가장 가까운 활성 평일(월요일)의 특식을 보여 드립니다.
                      </p>
                    </div>
                  </div>
                )}
              </motion.div>
            )}

            {/* 2. 식단표 화면 (CALENDAR TAB) */}
            {currentTab === 'calendar' && (
              <motion.div
                key="calendar-scene"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.3 }}
                className="space-y-6"
              >
                {/* Title & Static/Dynamic Week Header */}
                <section id="calendar-title-sec">
                  <span className="font-sans text-xs font-bold text-primary tracking-widest uppercase">주간 식단</span>
                  <h2 className="font-brand-bold text-2xl text-on-background mt-1 select-none">
                    {calendarWeekTitle}
                  </h2>
                </section>

                {/* Week Date Selector buttons (월~금 동적 생성) */}
                <section id="week-date-chips" className="flex justify-between items-center gap-2 py-1 overflow-x-auto no-scrollbar">
                  {weekDatesList.map((wDate, idx) => {
                    const isSelected = formatDateKey(wDate) === formatDateKey(selectedDate);
                    const isRealToday = formatDateKey(wDate) === formatDateKey(today);
                    const kstDay = getKoreanDayOfWeek(wDate, true);
                    const dateNum = wDate.getDate();

                    return (
                      <button
                        key={idx}
                        id={`w-date-${idx}`}
                        onClick={() => {
                          setSelectedDate(wDate);
                          showToast(`📅 ${formatKoreanDate(wDate)}의 식단을 구경합니다.`);
                        }}
                        className={`flex flex-col items-center justify-center min-w-[62px] py-3.5 rounded-2xl transition-all relative ${
                          isSelected 
                            ? 'bg-primary text-on-primary shadow-lg shadow-primary/20 scale-105 border-2 border-primary' 
                            : 'bg-surface-container hover:bg-surface-container-high text-on-surface-variant'
                        }`}
                      >
                        <span className={`text-xs font-medium ${isSelected ? 'opacity-90' : 'text-on-surface-variant'}`}>{kstDay}</span>
                        <span className="text-lg font-bold mt-1 font-mono">{dateNum}</span>
                        
                        {/* 오늘인 경우 상단 핀포인트 표시 */}
                        {isRealToday && (
                          <span className={`absolute -bottom-1 w-1.5 h-1.5 rounded-full ${isSelected ? 'bg-on-primary' : 'bg-primary animate-ping'}`}></span>
                        )}
                      </button>
                    );
                  })}
                </section>

                {/* Selected Day Meals List */}
                <div className="space-y-6" id="selected-meals-container">
                  
                  {/* Lunch Card */}
                  <article className="bg-surface-container-lowest rounded-2xl p-6 shadow-[0px_4px_20px_rgba(0,0,0,0.03)] border border-outline-variant/10 relative overflow-hidden">
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <span className="inline-block px-3 py-1 rounded-full bg-secondary-container text-on-secondary-container font-sans text-xs font-bold mb-2">
                          중식
                        </span>
                        <h3 className="font-brand-bold text-lg text-on-surface">
                          {selectedMealsForDay.lunch?.recommendMenuName || '점심 급식 식사'}
                        </h3>
                      </div>
                      <div className="text-right flex items-baseline gap-0.5">
                        <span className="text-primary font-bold text-xl font-mono">{selectedMealsForDay.lunch?.totalCalories || 0}</span>
                        <span className="text-on-surface-variant text-xs">kcal</span>
                      </div>
                    </div>

                    <p className="text-on-surface-variant text-sm leading-relaxed mb-5">
                      {selectedMealsForDay.lunch?.dishes.join(', ') || '식단 정보가 등록되지 않았습니다.'}
                    </p>

                    <div className="pt-4 border-t border-outline-variant/20">
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-xs text-on-surface-variant">단백질 달성도</span>
                        <span className="text-xs font-bold text-primary">85%</span>
                      </div>
                      <div className="w-full h-1.5 bg-surface-container rounded-full overflow-hidden">
                        <div className="h-full bg-primary rounded-full transition-all duration-1000 ease-out" style={{ width: '85%' }}></div>
                      </div>
                    </div>
                  </article>

                  {/* Dinner Card */}
                  <article className="bg-surface-container-lowest rounded-2xl p-6 shadow-[0px_4px_20px_rgba(0,0,0,0.03)] border border-outline-variant/10 relative overflow-hidden">
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <span className="inline-block px-3 py-1 rounded-full bg-tertiary-fixed text-on-tertiary-fixed-variant font-sans text-xs font-bold mb-2">
                          석식
                        </span>
                        <h3 className="font-brand-bold text-lg text-on-surface">
                          {selectedMealsForDay.dinner?.recommendMenuName || '저녁 급식 식사'}
                        </h3>
                      </div>
                      <div className="text-right flex items-baseline gap-0.5">
                        <span className="text-tertiary font-bold text-xl font-mono">{selectedMealsForDay.dinner?.totalCalories || 0}</span>
                        <span className="text-on-surface-variant text-xs">kcal</span>
                      </div>
                    </div>

                    <p className="text-on-surface-variant text-sm leading-relaxed mb-5">
                      {selectedMealsForDay.dinner?.dishes.join(', ') || '식단 정보가 등록되지 않았습니다.'}
                    </p>

                    <div className="pt-4 border-t border-outline-variant/20">
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-xs text-on-surface-variant">단백질 달성도</span>
                        <span className="text-xs font-bold text-tertiary">60%</span>
                      </div>
                      <div className="w-full h-1.5 bg-surface-container rounded-full overflow-hidden">
                        <div className="h-full bg-tertiary-container rounded-full transition-all duration-1000 ease-out" style={{ width: '60%' }}></div>
                      </div>
                    </div>
                  </article>

                  {/* Nutrition Tip Bento boxes */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-primary text-on-primary p-5 rounded-2xl flex flex-col justify-between aspect-square">
                      <div className="p-2 bg-on-primary/10 rounded-xl w-fit">
                        <Heart size={24} className="text-on-primary" />
                      </div>
                      <div>
                        <p className="text-xs opacity-80">오늘의 영양팁</p>
                        <p className="font-brand-bold text-md leading-tight mt-1">식이섬유가 풍부한 잡곡밥을 꼭 챙겨드세요!</p>
                      </div>
                    </div>
                    
                    <div className="bg-surface-container p-5 rounded-2xl flex flex-col justify-between aspect-square overflow-hidden relative">
                      <div className="z-10">
                        <p className="text-xs text-on-surface-variant">식재료 원산지</p>
                        <p className="font-brand-bold text-md text-on-surface leading-snug mt-1">
                          모든 육류는<br />국내산을 사용합니다
                        </p>
                      </div>
                      <ShieldCheck size={90} className="absolute -bottom-4 -right-4 opacity-10 rotate-12 text-primary" />
                    </div>
                  </div>

                </div>
              </motion.div>
            )}

            {/* 3. 영양계산 화면 (NUTRITION TAB) */}
            {currentTab === 'nutrition' && (
              <motion.div
                key="nutrition-scene"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.3 }}
                className="space-y-6"
              >
                {/* Title */}
                <div>
                  <span className="font-sans text-xs font-bold text-primary tracking-widest uppercase">영양 계산기</span>
                  <h2 className="font-brand-bold text-2xl text-on-surface mt-1">
                    {/* 영양계산 역시 오늘 날짜 정보를 유기적으로 매치 */}
                    {isWeekendValue ? '다음 급식일 영양 분석' : '오늘의 선택 영양'}
                  </h2>
                </div>

                {/* Dashboard Card with animated progress gauge */}
                <section id="calc-dashboard" className="bg-surface-container-lowest rounded-3xl p-6 shadow-[0px_4px_24px_rgba(0,0,0,0.03)] border border-outline-variant/10">
                  <div className="mb-4">
                    <p className="text-xs text-on-surface-variant leading-relaxed">
                      선택한 반찬들의 예상 총 영양소입니다. 일일 권장치 평균에 따른 지표를 실시간 반영합니다.
                    </p>
                  </div>

                  <div className="flex items-baseline gap-2 mb-6">
                    <span className="font-brand-bold text-3xl text-primary font-mono">{totals.kcal}</span>
                    <span className="font-brand-bold text-sm text-on-surface-variant">kcal</span>
                  </div>

                  {/* Progress bars */}
                  <div className="space-y-4">
                    {/* Protein */}
                    <div className="space-y-1">
                      <div className="flex justify-between text-xs">
                        <span className="font-semibold text-on-surface-variant">단백질</span>
                        <span className="font-bold">{totals.protein} / {targets.protein}g</span>
                      </div>
                      <div className="h-1.5 w-full bg-surface-container rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-primary transition-all duration-500 rounded-full" 
                          style={{ width: `${targetPercentages.protein}%` }}
                        ></div>
                      </div>
                    </div>

                    {/* Carbs */}
                    <div className="space-y-1">
                      <div className="flex justify-between text-xs">
                        <span className="font-semibold text-on-surface-variant">탄수화물</span>
                        <span className="font-bold">{totals.carbs} / {targets.carbs}g</span>
                      </div>
                      <div className="h-1.5 w-full bg-surface-container rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-secondary transition-all duration-500 rounded-full" 
                          style={{ width: `${targetPercentages.carbs}%` }}
                        ></div>
                      </div>
                    </div>

                    {/* Fat */}
                    <div className="space-y-1">
                      <div className="flex justify-between text-xs">
                        <span className="font-semibold text-on-surface-variant">지방</span>
                        <span className="font-bold">{totals.fat} / {targets.fat}g</span>
                      </div>
                      <div className="h-1.5 w-full bg-surface-container rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-tertiary transition-all duration-500 rounded-full" 
                          style={{ width: `${targetPercentages.fat}%` }}
                        ></div>
                      </div>
                    </div>
                  </div>
                </section>

                {/* Filter Chips row */}
                <section id="calc-chips-row" className="flex gap-2 overflow-x-auto no-scrollbar py-1">
                  {(['all', 'rice', 'soup', 'side', 'dessert'] as const).map((cty, idx) => {
                    const labelMap = { all: '전체', rice: '밥류', soup: '국/찌개', side: '반찬', dessert: '디저트' };
                    const isActive = calcFilter === cty;
                    return (
                      <button
                        key={idx}
                        id={`filter-chip-${cty}`}
                        onClick={() => setCalcFilter(cty)}
                        className={`px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap tracking-tight hover:scale-95 transition-all outline-none ${
                          isActive 
                            ? 'bg-primary text-on-primary shadow-sm' 
                            : 'bg-surface-container text-on-surface-variant hover:bg-surface-container-high'
                        }`}
                      >
                        {labelMap[cty]}
                      </button>
                    );
                  })}
                </section>

                {/* Interactive Menu List with dynamic checkbox selections */}
                <section id="calc-items-list" className="space-y-3.5">
                  <AnimatePresence initial={false}>
                    {filteredCalcItems.map((item) => {
                      const isAllergyWarn = profile.allergyAlertEnabled && profile.selectedAllergies.some(a => item.name.includes(a));
                      return (
                        <motion.div
                          layout
                          key={item.id}
                          onClick={() => handleToggleItem(item.id)}
                          className={`p-5 rounded-2xl border-2 transition-all cursor-pointer bg-surface-container-lowest flex items-center justify-between select-none ${
                            item.selected 
                              ? 'border-primary shadow-md shadow-primary/5' 
                              : 'border-transparent hover:shadow-sm hover:border-outline-variant/30'
                          }`}
                        >
                          <div className="flex items-center gap-4">
                            <span className="flex items-center justify-center shrink-0">
                              {item.selected ? (
                                <span className="material-symbols-outlined text-primary text-2xl" style={{ fontVariationSettings: "'FILL' 1" }}>
                                  check_circle
                                </span>
                              ) : (
                                <span className="material-symbols-outlined text-outline-variant text-2xl">
                                  radio_button_unchecked
                                </span>
                              )}
                            </span>

                            <div>
                              <div className="flex items-center gap-2">
                                <h4 className={`text-md ${item.selected ? 'font-bold text-on-surface' : 'text-on-surface-variant font-medium'}`}>
                                  {item.name}
                                </h4>
                                {isAllergyWarn && (
                                  <span className="bg-error-container text-error p-1 rounded-full text-[10px] flex items-center justify-center" title="안전 주의">
                                    <AlertTriangle size={12} />
                                  </span>
                                )}
                              </div>
                              <p className="text-xs text-on-surface-variant mt-0.5">{item.details}</p>
                            </div>
                          </div>

                          <div className="text-right shrink-0">
                            <span className="text-xs font-mono font-bold bg-surface-container px-2 py-1 rounded text-on-surface-variant">
                              {item.kcal} kcal
                            </span>
                          </div>
                        </motion.div>
                      );
                    })}
                  </AnimatePresence>
                </section>

                {/* Calculate floating action button */}
                <div id="calc-action-block" className="pt-4 pb-2">
                  <button 
                    id="save-calc-btn"
                    onClick={handleSaveCalculation}
                    className="w-full py-4 bg-primary text-on-primary hover:bg-primary-container rounded-xl font-brand-bold text-md shadow-lg shadow-primary/10 active:scale-95 transition-all text-center flex items-center justify-center gap-2"
                  >
                    <Calculator size={18} />
                    <span>계산 결과 저장하기</span>
                  </button>
                </div>
              </motion.div>
            )}

            {/* 4. 프로필 화면 (PROFILE TAB) */}
            {currentTab === 'profile' && (
              <motion.div
                key="profile-scene"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.3 }}
                className="space-y-6"
              >
                {/* Header profile info */}
                <section id="profile-card" className="relative overflow-hidden bg-gradient-to-br from-white to-[#f0f4e8] rounded-3xl p-6 shadow-[0px_4px_24px_rgba(0,0,0,0.02)] border border-outline-variant/10">
                  <div className="flex items-center gap-4 relative z-10">
                    <div className="relative">
                      <img 
                        src={profile.avatar} 
                        alt={profile.name} 
                        className="w-20 h-20 rounded-full object-cover border-4 border-white shadow-md"
                        referrerPolicy="no-referrer"
                      />
                      <button 
                        id="profile-edit-avatar-btn"
                        onClick={() => showToast('📷 프로필 사진 교체는 아직 준비중입니다.')}
                        className="absolute bottom-0 right-0 bg-primary text-on-primary p-1.5 rounded-full shadow-md active:scale-90 transition-all flex items-center justify-center"
                      >
                        <span className="material-symbols-outlined text-[14px]" style={{ fontVariationSettings: "'wght' 600" }}>edit</span>
                      </button>
                    </div>

                    <div className="flex-1">
                      <h2 className="font-brand-bold text-lg text-primary">{profile.name}</h2>
                      <p className="text-xs text-on-surface-variant font-medium mt-0.5">
                        {profile.grade} {profile.classRoom} {profile.number}
                      </p>
                    </div>

                    <button 
                      id="card-settings-btn"
                      onClick={() => showToast('⚙️ 설정 제어창으로 진입합니다.')}
                      className="bg-surface-container hover:bg-surface-container-high p-2 rounded-xl text-on-surface-variant transition-colors flex items-center justify-center"
                    >
                      <Settings size={20} />
                    </button>
                  </div>
                </section>

                {/* Settings list block */}
                <section id="settings-group" className="space-y-4">
                  
                  {/* Allergy configuration lock */}
                  <div className="bg-surface-container-lowest rounded-2xl p-6 shadow-[0px_4px_20px_rgba(0,0,0,0.02)] border border-outline-variant/10 space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="text-sm font-bold text-on-surface mb-0.5">알레르기 경고 알림</h3>
                        <p className="text-xs text-on-surface-variant leading-relaxed">
                          식단표와 급식 홈에 나열된 알레르기 유발 물질 확인 시 경보 표시
                        </p>
                      </div>
                      <label className="relative inline-flex items-center cursor-pointer select-none">
                        <input 
                          type="checkbox" 
                          checked={profile.allergyAlertEnabled}
                          onChange={(e) => setProfile(p => ({ ...p, allergyAlertEnabled: e.target.checked }))}
                          className="sr-only peer" 
                        />
                        <div className="w-11 h-6 bg-surface-containerpeer-focus:outline-none rounded-full peer dark:bg-surface-container peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
                      </label>
                    </div>

                    <div className="flex flex-wrap gap-1.5 pt-2">
                      {profile.selectedAllergies.map((allergy, i) => (
                        <span 
                          key={i} 
                          className="flex items-center gap-1 px-3 py-1.5 bg-secondary-container/40 text-secondary font-semibold text-xs rounded-full border border-secondary/20 font-sans"
                        >
                          <AlertTriangle size={12} className="text-secondary" />
                          <span>{allergy}</span>
                          <button 
                            type="button" 
                            onClick={() => handleRemoveAllergy(allergy)} 
                            className="ml-1 text-secondary/60 hover:text-secondary rounded-full flex items-center justify-center"
                          >
                            <X size={12} />
                          </button>
                        </span>
                      ))}

                      <button 
                        id="open-allergy-dialog-btn"
                        type="button"
                        onClick={() => setShowAllergyModal(true)}
                        className="flex items-center gap-1 px-3 py-1.5 bg-surface-container hover:bg-surface-container-high text-on-surface-variant font-semibold text-xs rounded-full transition-colors outline-none"
                      >
                        <Plus size={12} />
                        <span>추가</span>
                      </button>
                    </div>
                  </div>

                  {/* Daily alert setup info */}
                  <div className="bg-surface-container-lowest rounded-2xl p-6 shadow-[0px_4px_20px_rgba(0,0,0,0.02)] border border-outline-variant/10 flex items-center justify-between">
                    <div>
                      <h3 className="text-sm font-bold text-on-surface mb-0.5">일일 식단 알림</h3>
                      <p className="text-xs text-on-surface-variant leading-relaxed">
                        매일 아침 8시에 스마트폰 등으로 오늘의 식단 메뉴 자동 알림 송수신
                      </p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer select-none">
                      <input 
                        type="checkbox" 
                        checked={profile.dailyAlertEnabled}
                        onChange={(e) => setProfile(p => ({ ...p, dailyAlertEnabled: e.target.checked }))}
                        className="sr-only peer" 
                      />
                      <div className="w-11 h-6 bg-surface-container peer-focus:outline-none rounded-full peer dark:bg-surface-container peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
                    </label>
                  </div>

                  {/* Static help index menu list */}
                  <div className="bg-surface-container-lowest rounded-2xl overflow-hidden shadow-[0px_4px_20px_rgba(0,0,0,0.02)] border border-outline-variant/10">
                    <button 
                      onClick={() => showToast('📞 고객센터를 열고 있습니다.')}
                      className="w-full flex items-center justify-between p-5 hover:bg-surface-container transition-colors text-left outline-none"
                    >
                      <span className="text-xs font-bold text-on-surface">고객센터 / 문의하기</span>
                      <ChevronRight size={16} className="text-outline-variant" />
                    </button>
                    <div className="h-[1px] bg-outline-variant/10 mx-5"></div>
                    
                    <button 
                      onClick={() => showToast('📜 이용약관 법적 동의안을 로드합니다.')}
                      className="w-full flex items-center justify-between p-5 hover:bg-surface-container transition-colors text-left outline-none"
                    >
                      <span className="text-xs font-bold text-on-surface">이용약관</span>
                      <ChevronRight size={16} className="text-outline-variant" />
                    </button>
                    <div className="h-[1px] bg-outline-variant/10 mx-5"></div>

                    <button 
                      onClick={() => showToast('🔒 안전하게 로그아웃 되었습니다.')}
                      className="w-full flex items-center justify-between p-5 hover:bg-surface-container transition-colors text-left outline-none"
                    >
                      <span className="text-xs font-bold text-error">로그아웃</span>
                      <LogOut size={16} className="text-error/70" />
                    </button>
                  </div>

                </section>

                {/* Footer credit statements */}
                <footer className="pt-8 pb-12 text-center space-y-1.5 opacity-60 font-sans">
                  <p className="text-[11px] text-on-surface-variant">© 2026 씨마스고등학교 급식</p>
                  <p className="text-[10px] text-on-surface-variant">건강하고 맛있는 최상의 학교 식단 안내 파트너</p>
                </footer>
              </motion.div>
            )}

          </AnimatePresence>
        </main>

        {/* ============================================================== */}
        {/* COMMON BOTTOM NAVIGATION BAR                                  */}
        {/* ============================================================== */}
        <nav id="app-bottom-nav" className="fixed bottom-0 left-0 w-full z-50 flex justify-around items-center px-4 pb-8 pt-3 bg-white/70 backdrop-blur-md border-t border-outline-variant/20 shadow-lg max-w-md mx-auto right-0 rounded-t-3xl">
          {/* 1. 홈 */}
          <button 
            id="nav-btn-home"
            onClick={() => setCurrentTab('home')}
            type="button"
            className={`flex flex-col items-center justify-center px-4 py-1.5 rounded-xl active:scale-90 transition-all duration-200 outline-none ${
              currentTab === 'home' 
                ? 'bg-primary text-on-primary shadow-sm' 
                : 'text-on-surface-variant hover:bg-surface-container/50'
            }`}
          >
            <span className="material-symbols-outlined text-[22px]" style={{ fontVariationSettings: currentTab === 'home' ? "'FILL' 1" : "'FILL' 0" }}>
              home
            </span>
            <span className="text-[10px] font-semibold mt-0.5">홈</span>
          </button>

          {/* 2. 식단표 */}
          <button 
            id="nav-btn-calendar"
            onClick={() => setCurrentTab('calendar')}
            type="button"
            className={`flex flex-col items-center justify-center px-4 py-1.5 rounded-xl active:scale-90 transition-all duration-200 outline-none ${
              currentTab === 'calendar' 
                ? 'bg-primary text-on-primary shadow-sm' 
                : 'text-on-surface-variant hover:bg-surface-container/50'
            }`}
          >
            <span className="material-symbols-outlined text-[22px]" style={{ fontVariationSettings: currentTab === 'calendar' ? "'FILL' 1" : "'FILL' 0" }}>
              calendar_month
            </span>
            <span className="text-[10px] font-semibold mt-0.5">식단표</span>
          </button>

          {/* 3. 영양계산 */}
          <button 
            id="nav-btn-nutrition"
            onClick={() => setCurrentTab('nutrition')}
            type="button"
            className={`flex flex-col items-center justify-center px-4 py-1.5 rounded-xl active:scale-90 transition-all duration-200 outline-none ${
              currentTab === 'nutrition' 
                ? 'bg-primary text-on-primary shadow-sm' 
                : 'text-on-surface-variant hover:bg-surface-container/50'
            }`}
          >
            <span className="material-symbols-outlined text-[22px]" style={{ fontVariationSettings: currentTab === 'nutrition' ? "'FILL' 1" : "'FILL' 0" }}>
              calculate
            </span>
            <span className="text-[10px] font-semibold mt-0.5">영양계산</span>
          </button>

          {/* 4. 프로필 */}
          <button 
            id="nav-btn-profile"
            onClick={() => setCurrentTab('profile')}
            type="button"
            className={`flex flex-col items-center justify-center px-4 py-1.5 rounded-xl active:scale-90 transition-all duration-200 outline-none ${
              currentTab === 'profile' 
                ? 'bg-primary text-on-primary shadow-sm' 
                : 'text-on-surface-variant hover:bg-surface-container/50'
            }`}
          >
            <span className="material-symbols-outlined text-[22px]" style={{ fontVariationSettings: currentTab === 'profile' ? "'FILL' 1" : "'FILL' 0" }}>
              person
            </span>
            <span className="text-[10px] font-semibold mt-0.5">프로필</span>
          </button>
        </nav>

        {/* Allergy Insertion Modal */}
        <AnimatePresence>
          {showAllergyModal && (
            <div id="allergy-dialog-bg" className="fixed inset-0 bg-black/40 z-[999] flex items-center justify-center p-4">
              <motion.div 
                initial={{ opacity: 0, scale: 0.95, y: 10 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 10 }}
                className="bg-background w-full max-w-xs rounded-2xl p-6 border border-outline-variant shadow-2xl space-y-4"
              >
                <div className="flex justify-between items-center pb-2 border-b border-outline-variant/10">
                  <h3 className="font-brand-bold text-sm text-primary">알레르기 성분 추가</h3>
                  <button type="button" onClick={() => setShowAllergyModal(false)} className="text-on-surface-variant hover:text-on-surface">
                    <X size={18} />
                  </button>
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="allergy-name-input" className="text-xs text-on-surface-variant block font-medium">유발 물질 명칭 (ex. 땅콩, 우유, 밀...)</label>
                  <input 
                    id="allergy-name-input"
                    type="text" 
                    value={newAllergyInput}
                    onChange={(e) => setNewAllergyInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleAddAllergy();
                    }}
                    placeholder="명칭 입력"
                    className="w-full bg-surface-container-lowest px-3 py-2 rounded-xl text-sm border border-outline-variant focus:outline-none focus:border-primary"
                  />
                </div>
                <div className="flex gap-2 pt-2">
                  <button 
                    type="button" 
                    onClick={() => setShowAllergyModal(false)}
                    className="flex-1 py-2 rounded-xl text-xs font-semibold bg-surface-container-high hover:bg-surface-container-highest text-on-surface"
                  >
                    취소
                  </button>
                  <button 
                    type="button" 
                    onClick={handleAddAllergy}
                    className="flex-1 py-2 rounded-xl text-xs font-semibold bg-primary text-on-primary hover:opacity-90"
                  >
                    등록
                  </button>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

      </div>
    </div>
  );
}
