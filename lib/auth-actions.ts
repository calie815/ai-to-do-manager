/**
 * 인증 관련 액션 함수
 * 로그인, 로그아웃, 세션 확인 등
 */

'use client';

import { createClient } from '@/lib/supabase/client';

/**
 * 로그아웃 함수
 * @returns 성공 여부와 오류 메시지
 */
export const logout = async (): Promise<{ success: boolean; error?: string }> => {
  try {
    const supabase = createClient();

    // Supabase 로그아웃 실행
    const { error } = await supabase.auth.signOut();

    if (error) {
      console.error('로그아웃 오류:', error);
      return {
        success: false,
        error: '로그아웃에 실패했습니다. 다시 시도해주세요.',
      };
    }

    // 로그아웃 성공
    console.log('로그아웃 성공');
    return { success: true };
    
  } catch (error) {
    console.error('로그아웃 예외:', error);
    return {
      success: false,
      error: '로그아웃 처리 중 오류가 발생했습니다.',
    };
  }
};

/**
 * 현재 사용자 세션 확인
 * @returns 사용자 정보 또는 null
 */
export const getCurrentUser = async () => {
  try {
    const supabase = createClient();
    const { data: { user }, error } = await supabase.auth.getUser();

    if (error) {
      console.error('사용자 정보 조회 오류:', error);
      return null;
    }

    return user;
  } catch (error) {
    console.error('사용자 정보 조회 예외:', error);
    return null;
  }
};

/**
 * 현재 세션 확인
 * @returns 세션 정보 또는 null
 */
export const getSession = async () => {
  try {
    const supabase = createClient();
    const { data: { session }, error } = await supabase.auth.getSession();

    if (error) {
      console.error('세션 조회 오류:', error);
      return null;
    }

    return session;
  } catch (error) {
    console.error('세션 조회 예외:', error);
    return null;
  }
};

