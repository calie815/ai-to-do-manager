/**
 * AI 할 일 생성 API 클라이언트 함수
 */

import { TodoFormData } from '@/components/todo/TodoForm';

type GenerateTodoResponse = {
  title: string;
  description: string;
  due_date: string;
  priority: 'high' | 'medium' | 'low';
  category: string[];
  completed: boolean;
};

type GenerateTodoError = {
  error: string;
};

/**
 * 자연어 텍스트를 구조화된 할 일 데이터로 변환
 * @param text - 자연어로 입력된 할 일 텍스트
 * @returns 구조화된 할 일 데이터
 */
export const generateTodoFromText = async (text: string): Promise<TodoFormData> => {
  try {
    const response = await fetch('/api/ai/generate-todo', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ text }),
    });

    if (!response.ok) {
      const errorData: GenerateTodoError = await response.json();
      throw new Error(errorData.error || '할 일 생성에 실패했습니다.');
    }

    const data: GenerateTodoResponse = await response.json();

    // TodoFormData 형식으로 변환
    return {
      title: data.title,
      description: data.description,
      due_date: data.due_date,
      priority: data.priority,
      category: data.category,
      completed: data.completed,
    };
  } catch (error) {
    console.error('AI 할 일 생성 오류:', error);
    throw error;
  }
};

