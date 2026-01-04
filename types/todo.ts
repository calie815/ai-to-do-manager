/**
 * Todo 관련 타입 정의
 */

/**
 * 우선순위 타입
 */
export type Priority = 'high' | 'medium' | 'low';

/**
 * 진행 상태 타입
 */
export type TodoStatus = 'in_progress' | 'completed' | 'overdue';

/**
 * 할 일 데이터 타입
 */
export type Todo = {
  id: string;
  user_id: string;
  title: string;
  description: string | null;
  created_date: string;
  due_date: string | null;
  priority: Priority;
  category: string[];
  completed: boolean;
  updated_at: string;
};

/**
 * 할 일 생성/수정 입력 타입
 */
export type TodoInput = Omit<Todo, 'id' | 'user_id' | 'created_date' | 'updated_at'>;

/**
 * 우선순위 레이블 매핑
 */
export const PRIORITY_LABELS: Record<Priority, string> = {
  high: '높음',
  medium: '중간',
  low: '낮음',
};

/**
 * 우선순위 색상 매핑 (Tailwind CSS)
 */
export const PRIORITY_COLORS: Record<Priority, string> = {
  high: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400',
  medium: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400',
  low: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400',
};

/**
 * 기본 카테고리 옵션
 */
export const DEFAULT_CATEGORIES = ['업무', '개인', '학습', '건강', '쇼핑', '기타'];

