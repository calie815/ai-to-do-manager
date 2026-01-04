/**
 * 인증 상태 관리 훅
 * Supabase 인증 상태를 실시간으로 감지하고 관리
 */

'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import type { User } from '@supabase/supabase-js';

type UseAuthReturn = {
  user: User | null;
  loading: boolean;
  signOut: () => Promise<void>;
};

/**
 * 인증 상태를 관리하는 커스텀 훅
 * @returns 사용자 정보, 로딩 상태, 로그아웃 함수
 */
export const useAuth = (): UseAuthReturn => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const supabase = createClient();

  useEffect(() => {
    // 초기 사용자 정보 가져오기
    const getInitialUser = async () => {
      try {
        const {
          data: { user: currentUser },
        } = await supabase.auth.getUser();
        setUser(currentUser);
      } catch (error) {
        console.error('사용자 정보 조회 오류:', error);
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    getInitialUser();

    // 인증 상태 변화 감지 (실시간)
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      console.log('인증 상태 변화:', event, session?.user?.email);
      setUser(session?.user ?? null);

      // 로그인/로그아웃 시 페이지 리프레시
      if (event === 'SIGNED_IN' || event === 'SIGNED_OUT') {
        router.refresh();
      }
    });

    // 정리 함수
    return () => {
      subscription.unsubscribe();
    };
  }, [router, supabase.auth]);

  // 로그아웃 함수
  const signOut = async () => {
    try {
      await supabase.auth.signOut();
      setUser(null);
      router.push('/login');
      router.refresh();
    } catch (error) {
      console.error('로그아웃 오류:', error);
      throw error;
    }
  };

  return { user, loading, signOut };
};

