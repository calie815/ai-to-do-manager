/**
 * Supabase 클라이언트 (클라이언트 컴포넌트용)
 * 브라우저에서 실행되는 클라이언트 컴포넌트에서 사용
 */

import { createBrowserClient } from '@supabase/ssr';

/**
 * 클라이언트 컴포넌트용 Supabase 클라이언트 생성
 * @returns Supabase 브라우저 클라이언트
 */
export const createClient = () => {
  // 환경 변수 확인
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  if (!supabaseUrl || !supabaseKey) {
    throw new Error('Supabase 환경 변수가 설정되지 않았습니다.');
  }

  return createBrowserClient(supabaseUrl, supabaseKey);
};

