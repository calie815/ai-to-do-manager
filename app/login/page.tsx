/**
 * 로그인 페이지
 * 이메일/비밀번호 기반 사용자 인증
 */

'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { LoginForm } from '@/components/auth/LoginForm';
import { CheckCircle2, Sparkles, Zap } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { useAuth } from '@/hooks/use-auth';

/**
 * 로그인 페이지 컴포넌트
 */
const LoginPage = () => {
  const router = useRouter();
  const { user, loading } = useAuth();

  // 이미 로그인된 사용자는 메인 페이지로 리다이렉트
  useEffect(() => {
    if (!loading && user) {
      router.push('/');
    }
  }, [user, loading, router]);

  // 로딩 중이거나 이미 로그인된 경우 로딩 화면 표시
  if (loading || user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-white to-purple-50 dark:from-gray-900 dark:via-gray-900 dark:to-gray-800">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">로딩 중...</p>
        </div>
      </div>
    );
  }

  // 로그인 처리 (Supabase Auth 연동)
  const handleLogin = async (email: string, password: string) => {
    try {
      const supabase = createClient();

      // Supabase 로그인 실행
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        // 에러 메시지를 사용자 친화적으로 변환
        if (error.message.includes('Invalid login credentials')) {
          throw new Error('이메일 또는 비밀번호가 올바르지 않습니다.');
        } else if (error.message.includes('Email not confirmed')) {
          throw new Error('이메일 인증이 완료되지 않았습니다. 이메일을 확인해주세요.');
        } else if (error.message.includes('invalid email')) {
          throw new Error('유효하지 않은 이메일 형식입니다.');
        } else {
          throw new Error('로그인에 실패했습니다. 다시 시도해주세요.');
        }
      }

      // 로그인 성공
      console.log('로그인 성공:', data);

      // 메인 페이지로 리다이렉트
      router.push('/');
      router.refresh();
      
    } catch (error) {
      console.error('로그인 오류:', error);
      
      // 오류를 상위로 전달 (LoginForm에서 표시)
      throw error;
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-white to-purple-50 dark:from-gray-900 dark:via-gray-900 dark:to-gray-800 p-4">
      <div className="w-full max-w-6xl grid lg:grid-cols-2 gap-8 items-center">
        {/* 왼쪽: 서비스 소개 */}
        <div className="hidden lg:block space-y-6">
          {/* 로고 및 제목 */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-primary flex items-center justify-center">
                <CheckCircle2 className="w-7 h-7 text-primary-foreground" />
              </div>
              <h1 className="text-4xl font-bold bg-gradient-to-r from-primary to-purple-600 bg-clip-text text-transparent">
                AI Todo Manager
              </h1>
            </div>
            
            <p className="text-xl text-muted-foreground">
              AI가 도와주는 스마트한 할 일 관리
            </p>
          </div>

          {/* 주요 기능 소개 */}
          <div className="space-y-4 mt-12">
            <div className="flex items-start gap-4">
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                <Sparkles className="w-5 h-5 text-primary" />
              </div>
              <div>
                <h3 className="font-semibold text-lg mb-1">AI 자동 생성</h3>
                <p className="text-muted-foreground">
                  자연어로 입력하면 AI가 자동으로 구조화된 할 일을 생성합니다
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="w-10 h-10 rounded-lg bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center flex-shrink-0">
                <Zap className="w-5 h-5 text-purple-600 dark:text-purple-400" />
              </div>
              <div>
                <h3 className="font-semibold text-lg mb-1">스마트 분석</h3>
                <p className="text-muted-foreground">
                  AI가 일일/주간 생산성을 분석하고 인사이트를 제공합니다
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="w-10 h-10 rounded-lg bg-green-100 dark:bg-green-900/30 flex items-center justify-center flex-shrink-0">
                <CheckCircle2 className="w-5 h-5 text-green-600 dark:text-green-400" />
              </div>
              <div>
                <h3 className="font-semibold text-lg mb-1">효율적인 관리</h3>
                <p className="text-muted-foreground">
                  우선순위, 카테고리, 마감일로 체계적으로 할 일을 관리하세요
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* 오른쪽: 로그인 폼 */}
        <div className="flex flex-col items-center justify-center">
          {/* 모바일 로고 */}
          <div className="lg:hidden mb-8 text-center">
            <div className="flex items-center justify-center gap-3 mb-2">
              <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center">
                <CheckCircle2 className="w-6 h-6 text-primary-foreground" />
              </div>
              <h1 className="text-2xl font-bold bg-gradient-to-r from-primary to-purple-600 bg-clip-text text-transparent">
                AI Todo Manager
              </h1>
            </div>
            <p className="text-sm text-muted-foreground">
              AI가 도와주는 스마트한 할 일 관리
            </p>
          </div>

          {/* 로그인 폼 */}
          <LoginForm onSubmit={handleLogin} />
        </div>
      </div>
    </div>
  );
};

export default LoginPage;

