/**
 * 회원가입 페이지
 * 이메일/비밀번호 기반 사용자 등록
 */

'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { SignupForm } from '@/components/auth/SignupForm';
import { CheckCircle2, Sparkles, Zap, Mail } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';

/**
 * 회원가입 페이지 컴포넌트
 */
const SignupPage = () => {
  const router = useRouter();
  const [emailVerificationRequired, setEmailVerificationRequired] = useState(false);
  const [registeredEmail, setRegisteredEmail] = useState('');

  // 회원가입 처리 (Supabase Auth 연동)
  const handleSignup = async (email: string, password: string, name: string) => {
    try {
      const supabase = createClient();

      // Supabase 회원가입 실행
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: name,
          },
        },
      });

      if (error) {
        // 에러 메시지를 사용자 친화적으로 변환
        if (error.message.includes('already registered')) {
          throw new Error('이미 등록된 이메일입니다. 로그인 페이지로 이동해주세요.');
        } else if (error.message.includes('invalid email')) {
          throw new Error('유효하지 않은 이메일 형식입니다.');
        } else if (error.message.includes('Password should be')) {
          throw new Error('비밀번호는 최소 6자 이상이어야 합니다.');
        } else {
          throw new Error('회원가입에 실패했습니다. 다시 시도해주세요.');
        }
      }

      // 회원가입 성공
      console.log('회원가입 성공:', data);

      // 이메일 확인이 필요한 경우
      if (data.user && !data.session) {
        setRegisteredEmail(email);
        setEmailVerificationRequired(true);
      } 
      // 이메일 확인 없이 바로 로그인된 경우 (Auto Confirm 설정)
      else if (data.session) {
        // 메인 페이지로 리다이렉트
        router.push('/');
        router.refresh();
      }
      
    } catch (error) {
      console.error('회원가입 오류:', error);
      
      // 오류를 상위로 전달 (SignupForm에서 표시)
      throw error;
    }
  };

  // 이메일 확인 대기 화면
  if (emailVerificationRequired) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-white to-purple-50 dark:from-gray-900 dark:via-gray-900 dark:to-gray-800 p-4">
        <div className="w-full max-w-md">
          <Alert className="bg-primary/5 border-primary">
            <Mail className="h-5 w-5 text-primary" />
            <AlertTitle className="text-lg font-semibold mb-2">이메일 인증이 필요합니다</AlertTitle>
            <AlertDescription className="space-y-3">
              <p className="text-sm">
                <strong>{registeredEmail}</strong>로 인증 링크를 발송했습니다.
              </p>
              <p className="text-sm text-muted-foreground">
                이메일을 확인하고 인증 링크를 클릭하면 회원가입이 완료됩니다.
              </p>
              <p className="text-sm text-muted-foreground">
                이메일을 받지 못하셨나요? 스팸 메일함을 확인해주세요.
              </p>
              <div className="pt-4 flex gap-2">
                <Button
                  variant="outline"
                  onClick={() => router.push('/login')}
                  className="flex-1"
                >
                  로그인 페이지로
                </Button>
              </div>
            </AlertDescription>
          </Alert>
        </div>
      </div>
    );
  }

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

        {/* 오른쪽: 회원가입 폼 */}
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

          {/* 회원가입 폼 */}
          <SignupForm onSubmit={handleSignup} />
        </div>
      </div>
    </div>
  );
};

export default SignupPage;

