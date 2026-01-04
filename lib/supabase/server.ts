/**
 * Supabase 클라이언트 (서버 컴포넌트용)
 * 서버 컴포넌트, API 라우트, Server Actions에서 사용
 */

import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';

/**
 * 서버 컴포넌트용 Supabase 클라이언트 생성
 * @returns Supabase 서버 클라이언트
 */
export const createClient = async () => {
  // 환경 변수 확인
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  if (!supabaseUrl || !supabaseKey) {
    throw new Error('Supabase 환경 변수가 설정되지 않았습니다.');
  }

  const cookieStore = await cookies();

  return createServerClient(supabaseUrl, supabaseKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => {
            cookieStore.set(name, value, options);
          });
        } catch (error) {
          // 서버 컴포넌트에서 쿠키 설정 시 발생할 수 있는 오류 처리
          // Server Action이나 Route Handler에서는 쿠키 설정 가능
        }
      },
    },
  });
};

