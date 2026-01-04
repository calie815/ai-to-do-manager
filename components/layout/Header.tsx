/**
 * Header 컴포넌트
 * 서비스 로고, 사용자 정보, 로그아웃 버튼 표시
 */

'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { CheckCircle2, LogOut, User, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { logout } from '@/lib/auth-actions';
import { useToast } from '@/hooks/use-toast';

type HeaderProps = {
  userName?: string;
  userEmail?: string;
  onLogout?: () => void;
};

/**
 * 메인 헤더 컴포넌트
 * @param userName - 사용자 이름
 * @param userEmail - 사용자 이메일
 * @param onLogout - 로그아웃 핸들러 (선택사항, 없으면 기본 동작 사용)
 */
export const Header = ({ userName = '홍길동', userEmail = 'user@example.com', onLogout }: HeaderProps) => {
  const router = useRouter();
  const { toast } = useToast();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  // 사용자 이름의 첫 글자 추출 (아바타용)
  const userInitial = userName.charAt(0).toUpperCase();

  // 로그아웃 처리
  const handleLogout = async () => {
    // 커스텀 핸들러가 있으면 그것을 사용
    if (onLogout) {
      onLogout();
      return;
    }

    // 기본 로그아웃 동작
    try {
      setIsLoggingOut(true);

      const { success, error } = await logout();

      if (!success) {
        toast({
          variant: 'destructive',
          title: '로그아웃 실패',
          description: error || '로그아웃에 실패했습니다.',
        });
        return;
      }

      // 로그아웃 성공
      toast({
        title: '로그아웃 완료',
        description: '안전하게 로그아웃되었습니다.',
      });

      // 로그인 페이지로 이동
      router.push('/login');
      router.refresh();
      
    } catch (error) {
      console.error('로그아웃 처리 오류:', error);
      toast({
        variant: 'destructive',
        title: '오류',
        description: '로그아웃 처리 중 문제가 발생했습니다.',
      });
    } finally {
      setIsLoggingOut(false);
    }
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center justify-between">
        {/* 로고 및 서비스 이름 */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center">
            <CheckCircle2 className="w-6 h-6 text-primary-foreground" />
          </div>
          <div>
            <h1 className="text-xl font-bold bg-gradient-to-r from-primary to-purple-600 bg-clip-text text-transparent">
              AI Todo Manager
            </h1>
            <p className="text-xs text-muted-foreground hidden sm:block">
              AI가 도와주는 스마트한 할 일 관리
            </p>
          </div>
        </div>

        {/* 사용자 정보 및 로그아웃 */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="relative h-10 w-10 rounded-full" disabled={isLoggingOut}>
              <Avatar className="h-10 w-10">
                <AvatarFallback className="bg-primary text-primary-foreground">
                  {userInitial}
                </AvatarFallback>
              </Avatar>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent className="w-56" align="end" forceMount>
            <DropdownMenuLabel className="font-normal">
              <div className="flex flex-col space-y-1">
                <p className="text-sm font-medium leading-none">{userName}</p>
                <p className="text-xs leading-none text-muted-foreground">{userEmail}</p>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem className="cursor-pointer">
              <User className="mr-2 h-4 w-4" />
              <span>프로필</span>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              className="cursor-pointer text-destructive focus:text-destructive"
              onClick={handleLogout}
              disabled={isLoggingOut}
            >
              {isLoggingOut ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  <span>로그아웃 중...</span>
                </>
              ) : (
                <>
                  <LogOut className="mr-2 h-4 w-4" />
                  <span>로그아웃</span>
                </>
              )}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
};


