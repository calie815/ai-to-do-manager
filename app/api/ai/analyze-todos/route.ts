/**
 * AI 할 일 분석 API Route
 * 사용자의 할 일 목록을 분석하여 요약과 인사이트 제공
 */

import { google } from '@ai-sdk/google';
import { generateObject } from 'ai';
import { z } from 'zod';
import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

// 분석 결과 스키마
const analysisSchema = z.object({
  summary: z.string().describe('할 일 목록 요약 (완료율 포함)'),
  urgentTasks: z.array(z.string()).describe('긴급한 할 일 목록 (제목만)'),
  insights: z.array(z.string()).describe('인사이트 배열 (시간대별 집중도, 우선순위 분포 등)'),
  recommendations: z.array(z.string()).describe('실행 가능한 추천 사항 배열'),
});

type TodoData = {
  title: string;
  description: string | null;
  due_date: string | null;
  priority: 'high' | 'medium' | 'low';
  category: string[];
  completed: boolean;
};

/**
 * POST /api/ai/analyze-todos
 * 사용자의 할 일 목록을 분석하여 요약과 인사이트 제공
 */
export async function POST(request: NextRequest) {
  try {
    // 환경 변수 확인
    const apiKey = process.env.GOOGLE_GENERATIVE_AI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        {
          error: 'AI 서비스 설정 오류',
          message: 'Google Generative AI API Key가 설정되지 않았습니다.',
        },
        { status: 500 }
      );
    }

    // 요청 본문 파싱
    const body = await request.json();
    const { period } = body; // 'today' | 'week'

    // 입력 검증
    if (period !== 'today' && period !== 'week') {
      return NextResponse.json(
        {
          error: '잘못된 요청',
          message: '분석 기간은 "today" 또는 "week"이어야 합니다.',
        },
        { status: 400 }
      );
    }

    // 인증 확인 및 사용자 정보 가져오기
    const supabase = await createClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        {
          error: '인증 오류',
          message: '로그인이 필요합니다.',
        },
        { status: 401 }
      );
    }

    // 할 일 목록 조회
    const now = new Date();
    const startOfDay = new Date(now);
    startOfDay.setHours(0, 0, 0, 0);

    const startOfWeek = new Date(now);
    const dayOfWeek = startOfWeek.getDay();
    const diff = startOfWeek.getDate() - dayOfWeek + (dayOfWeek === 0 ? -6 : 1); // 월요일
    startOfWeek.setDate(diff);
    startOfWeek.setHours(0, 0, 0, 0);

    const endOfWeek = new Date(startOfWeek);
    endOfWeek.setDate(endOfWeek.getDate() + 6);
    endOfWeek.setHours(23, 59, 59, 999);

    let query = supabase
      .from('todos')
      .select('*')
      .eq('user_id', user.id)
      .order('created_date', { ascending: false });

    if (period === 'today') {
      query = query.gte('created_date', startOfDay.toISOString());
    } else {
      query = query.gte('created_date', startOfWeek.toISOString()).lte('created_date', endOfWeek.toISOString());
    }

    const { data: todos, error: dbError } = await query;

    if (dbError) {
      console.error('할 일 조회 오류:', dbError);
      return NextResponse.json(
        {
          error: '데이터 조회 오류',
          message: '할 일 목록을 불러오는데 실패했습니다.',
        },
        { status: 500 }
      );
    }

    if (!todos || todos.length === 0) {
      return NextResponse.json(
        {
          error: '데이터 없음',
          message: period === 'today' ? '오늘의 할 일이 없습니다.' : '이번 주 할 일이 없습니다.',
        },
        { status: 404 }
      );
    }

    // 이전 기간 데이터 조회 (비교용)
    let previousPeriodTodos: any[] = [];
    if (period === 'week') {
      // 이전 주 데이터 조회
      const prevWeekStart = new Date(startOfWeek);
      prevWeekStart.setDate(prevWeekStart.getDate() - 7);
      const prevWeekEnd = new Date(startOfWeek);
      prevWeekEnd.setMilliseconds(prevWeekEnd.getMilliseconds() - 1);

      const { data: prevTodos } = await supabase
        .from('todos')
        .select('*')
        .eq('user_id', user.id)
        .gte('created_date', prevWeekStart.toISOString())
        .lte('created_date', prevWeekEnd.toISOString());

      previousPeriodTodos = prevTodos || [];
    } else if (period === 'today') {
      // 어제 데이터 조회
      const yesterday = new Date(startOfDay);
      yesterday.setDate(yesterday.getDate() - 1);
      const yesterdayEnd = new Date(startOfDay);
      yesterdayEnd.setMilliseconds(yesterdayEnd.getMilliseconds() - 1);

      const { data: prevTodos } = await supabase
        .from('todos')
        .select('*')
        .eq('user_id', user.id)
        .gte('created_date', yesterday.toISOString())
        .lte('created_date', yesterdayEnd.toISOString());

      previousPeriodTodos = prevTodos || [];
    }

    // ========== 완료율 분석 ==========
    const totalCount = todos.length;
    const completedCount = todos.filter((t) => t.completed).length;
    const completionRate = Math.round((completedCount / totalCount) * 100);

    // 우선순위별 완료율
    const priorityCompletion = {
      high: {
        total: todos.filter((t) => t.priority === 'high').length,
        completed: todos.filter((t) => t.priority === 'high' && t.completed).length,
        rate: 0,
      },
      medium: {
        total: todos.filter((t) => t.priority === 'medium').length,
        completed: todos.filter((t) => t.priority === 'medium' && t.completed).length,
        rate: 0,
      },
      low: {
        total: todos.filter((t) => t.priority === 'low').length,
        completed: todos.filter((t) => t.priority === 'low' && t.completed).length,
        rate: 0,
      },
    };
    Object.keys(priorityCompletion).forEach((key) => {
      const p = priorityCompletion[key as keyof typeof priorityCompletion];
      p.rate = p.total > 0 ? Math.round((p.completed / p.total) * 100) : 0;
    });

    // 이전 기간 대비 완료율 비교
    const prevCompletionRate =
      previousPeriodTodos.length > 0
        ? Math.round((previousPeriodTodos.filter((t) => t.completed).length / previousPeriodTodos.length) * 100)
        : null;
    const completionImprovement = prevCompletionRate !== null ? completionRate - prevCompletionRate : null;

    // ========== 시간 관리 분석 ==========
    // 마감일 준수율 (완료된 작업 중 마감일 전/당일 완료 비율)
    const completedWithDueDate = todos.filter((t) => t.completed && t.due_date);
    const onTimeCompleted = completedWithDueDate.filter((t) => {
      const dueDate = new Date(t.due_date);
      const completedDate = new Date(t.updated_at);
      return completedDate <= dueDate;
    }).length;
    const deadlineComplianceRate =
      completedWithDueDate.length > 0 ? Math.round((onTimeCompleted / completedWithDueDate.length) * 100) : null;

    // 연기된 할 일 (마감일이 지났지만 미완료)
    const overdueTodos = todos.filter((t) => {
      if (t.completed || !t.due_date) return false;
      return new Date(t.due_date) < now;
    });
    const overdueCount = overdueTodos.length;

    // 연기 패턴 분석 (카테고리별, 우선순위별)
    const overdueByCategory: Record<string, number> = {};
    const overdueByPriority: Record<'high' | 'medium' | 'low', number> = { high: 0, medium: 0, low: 0 };
    overdueTodos.forEach((t) => {
      t.category.forEach((cat: string) => {
        overdueByCategory[cat] = (overdueByCategory[cat] || 0) + 1;
      });
      overdueByPriority[t.priority as 'high' | 'medium' | 'low']++;
    });

    // 시간대별 업무 집중도 (마감일 기준)
    const timeDistribution: Record<string, number> = {
      '아침 이전(00-09)': 0,
      '오전(09-12)': 0,
      '오후(12-18)': 0,
      '저녁(18-21)': 0,
      '밤(21-24)': 0,
    };
    todos.forEach((todo) => {
      if (todo.due_date) {
        const hour = new Date(todo.due_date).getHours();
        if (hour < 9) timeDistribution['아침 이전(00-09)']++;
        else if (hour < 12) timeDistribution['오전(09-12)']++;
        else if (hour < 18) timeDistribution['오후(12-18)']++;
        else if (hour < 21) timeDistribution['저녁(18-21)']++;
        else timeDistribution['밤(21-24)']++;
      }
    });

    // ========== 생산성 패턴 분석 ==========
    // 요일별 완료 패턴 (이번 주인 경우만)
    const dayCompletion: Record<string, { total: number; completed: number }> = {};
    if (period === 'week') {
      todos.forEach((todo) => {
        const createdDay = new Date(todo.created_date).toLocaleDateString('ko-KR', { weekday: 'long' });
        if (!dayCompletion[createdDay]) {
          dayCompletion[createdDay] = { total: 0, completed: 0 };
        }
        dayCompletion[createdDay].total++;
        if (todo.completed) {
          dayCompletion[createdDay].completed++;
        }
      });
    }

    // 완료된 작업의 공통 특징
    const completedTodos = todos.filter((t) => t.completed);
    const completedCategoryDistribution: Record<string, number> = {};
    const completedPriorityDistribution: Record<'high' | 'medium' | 'low', number> = { high: 0, medium: 0, low: 0 };
    completedTodos.forEach((t) => {
      t.category.forEach((cat: string) => {
        completedCategoryDistribution[cat] = (completedCategoryDistribution[cat] || 0) + 1;
      });
      completedPriorityDistribution[t.priority as 'high' | 'medium' | 'low']++;
    });

    // 미완료 작업의 공통 특징 (자주 미루는 작업 유형)
    const incompleteTodos = todos.filter((t) => !t.completed);
    const incompleteCategoryDistribution: Record<string, number> = {};
    const incompletePriorityDistribution: Record<'high' | 'medium' | 'low', number> = { high: 0, medium: 0, low: 0 };
    incompleteTodos.forEach((t) => {
      t.category.forEach((cat: string) => {
        incompleteCategoryDistribution[cat] = (incompleteCategoryDistribution[cat] || 0) + 1;
      });
      incompletePriorityDistribution[t.priority as 'high' | 'medium' | 'low']++;
    });

    // ========== 우선순위 분포 ==========
    const priorityDistribution = {
      high: todos.filter((t) => t.priority === 'high').length,
      medium: todos.filter((t) => t.priority === 'medium').length,
      low: todos.filter((t) => t.priority === 'low').length,
    };

    // ========== 긴급 작업 ==========
    const urgentTodos = todos
      .filter((t) => {
        if (t.completed) return false;
        if (t.priority !== 'high') return false;
        if (!t.due_date) return true;
        const dueDate = new Date(t.due_date);
        const daysUntilDue = Math.ceil((dueDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
        return daysUntilDue <= 2;
      })
      .map((t) => t.title)
      .slice(0, 5);

    const highPriorityIncompleteCount = todos.filter((t) => t.priority === 'high' && !t.completed).length;

    // Gemini API를 사용하여 분석
    const { object } = await generateObject({
      model: google('gemini-2.0-flash-exp'), // gemini-2.5-flash는 현재 지원되지 않으므로 기존 모델 사용
      schema: analysisSchema,
      prompt: `다음은 사용자의 할 일 목록입니다. 친근하고 자연스러운 한국어로 요약과 인사이트를 제공해주세요.

분석 기간: ${period === 'today' ? '오늘' : '이번 주 (월요일~일요일)'}

할 일 목록:
${todos
  .map(
    (t, i) => `
${i + 1}. ${t.title}
   - 상태: ${t.completed ? '완료' : '진행 중'}
   - 우선순위: ${t.priority === 'high' ? '높음' : t.priority === 'medium' ? '중간' : '낮음'}
   - 마감일: ${t.due_date ? new Date(t.due_date).toLocaleString('ko-KR') : '없음'}
   - 카테고리: ${t.category.join(', ') || '없음'}
   ${t.description ? `- 설명: ${t.description}` : ''}`
  )
  .join('\n')}

통계 정보:
- 총 할 일 수: ${totalCount}개
- 완료: ${completedCount}개 (${completionRate}%)
- 미완료: ${totalCount - completedCount}개
- 긴급 작업 (높은 우선순위 + 미완료): ${highPriorityIncompleteCount}개
- 기한 초과: ${overdueCount}개
- 우선순위 분포: 높음 ${priorityDistribution.high}개, 중간 ${priorityDistribution.medium}개, 낮음 ${priorityDistribution.low}개
- 시간대별 분포: ${Object.entries(timeDistribution)
  .map(([time, count]) => `${time} ${count}개`)
  .join(', ') || '없음'}

다음 형식으로 응답해주세요:

1. summary: 완료율과 전체적인 상황을 포함한 간단한 요약 (예: "총 8개의 할 일 중 5개 완료(62.5%)")
2. urgentTasks: 긴급한 할 일 제목만 배열로 (최대 5개)
3. insights: 시간대별 집중도, 우선순위 분포, 패턴 등을 분석한 인사이트 (2-3개)
4. recommendations: 실행 가능한 구체적인 추천 사항 (2-3개)

문체는 친근하고 자연스러운 한국어로 작성해주세요.`,
    });

    return NextResponse.json(object);
  } catch (error) {
    console.error('AI 할 일 분석 오류:', error);

    // 에러 타입에 따라 다른 메시지 및 상태 코드 반환
    if (error instanceof Error) {
      // API 호출 한도 초과 (429)
      if (
        error.message.includes('quota') ||
        error.message.includes('limit') ||
        error.message.includes('429') ||
        error.message.includes('rate limit')
      ) {
        return NextResponse.json(
          {
            error: 'API 사용량 한도 초과',
            message: '잠시 후 다시 시도해주세요.',
          },
          { status: 429 }
        );
      }

      // API 키 오류 (500)
      if (
        error.message.includes('API key') ||
        error.message.includes('authentication') ||
        error.message.includes('401') ||
        error.message.includes('403')
      ) {
        return NextResponse.json(
          {
            error: 'AI 서비스 인증 오류',
            message: 'Google Generative AI API Key가 유효하지 않습니다.',
          },
          { status: 500 }
        );
      }

      // 네트워크 오류 (500)
      if (
        error.message.includes('network') ||
        error.message.includes('fetch') ||
        error.message.includes('timeout')
      ) {
        return NextResponse.json(
          {
            error: '네트워크 오류',
            message: 'AI 서비스에 연결할 수 없습니다. 네트워크 연결을 확인해주세요.',
          },
          { status: 500 }
        );
      }
    }

    // 기타 AI 처리 실패 (500)
    return NextResponse.json(
      {
        error: 'AI 분석 실패',
        message: '할 일 분석에 실패했습니다. 다시 시도해주세요.',
      },
      { status: 500 }
    );
  }
}

