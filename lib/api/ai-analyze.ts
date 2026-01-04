/**
 * AI 할 일 분석 API 클라이언트 함수
 */

export type AnalyzeTodosResponse = {
  summary: string;
  urgentTasks: string[];
  insights: string[];
  recommendations: string[];
};

type AnalyzeTodosError = {
  error: string;
  message?: string;
};

/**
 * 할 일 목록을 분석하여 요약과 인사이트 제공
 * @param period - 분석 기간 ('today' | 'week')
 * @returns 분석 결과
 */
export const analyzeTodos = async (period: 'today' | 'week'): Promise<AnalyzeTodosResponse> => {
  try {
    const response = await fetch('/api/ai/analyze-todos', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ period }),
    });

    if (!response.ok) {
      const errorData: AnalyzeTodosError = await response.json();
      throw new Error(errorData.message || errorData.error || '할 일 분석에 실패했습니다.');
    }

    const data: AnalyzeTodosResponse = await response.json();
    return data;
  } catch (error) {
    console.error('AI 할 일 분석 오류:', error);
    throw error;
  }
};

