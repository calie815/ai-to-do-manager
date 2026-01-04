/**
 * Mock 데이터
 * 개발 및 테스트용 더미 데이터
 */

import { Todo } from '@/types/todo';

/**
 * Mock 할 일 데이터
 */
export const mockTodos: Todo[] = [
  {
    id: '1',
    user_id: 'user-1',
    title: '프로젝트 기획서 작성',
    description: '신규 AI 기반 Todo 앱의 기획서를 작성하고 팀원들과 공유',
    created_date: '2026-01-01T09:00:00Z',
    due_date: '2026-01-05T18:00:00Z',
    priority: 'high',
    category: ['업무', '기획'],
    completed: false,
    updated_at: '2026-01-01T09:00:00Z',
  },
  {
    id: '2',
    user_id: 'user-1',
    title: '운동하기',
    description: '헬스장에서 1시간 운동',
    created_date: '2026-01-02T07:00:00Z',
    due_date: '2026-01-03T19:00:00Z',
    priority: 'medium',
    category: ['개인', '건강'],
    completed: true,
    updated_at: '2026-01-03T19:30:00Z',
  },
  {
    id: '3',
    user_id: 'user-1',
    title: 'TypeScript 공부',
    description: '타입스크립트 공식 문서 읽고 실습 프로젝트 진행',
    created_date: '2026-01-01T10:00:00Z',
    due_date: '2026-01-10T23:59:00Z',
    priority: 'medium',
    category: ['학습', '개발'],
    completed: false,
    updated_at: '2026-01-01T10:00:00Z',
  },
  {
    id: '4',
    user_id: 'user-1',
    title: '장보기',
    description: '마트에서 식료품 구매: 우유, 계란, 빵, 과일',
    created_date: '2026-01-02T15:00:00Z',
    due_date: '2026-01-02T20:00:00Z',
    priority: 'low',
    category: ['개인', '쇼핑'],
    completed: true,
    updated_at: '2026-01-02T19:00:00Z',
  },
  {
    id: '5',
    user_id: 'user-1',
    title: '팀 회의 준비',
    description: '내일 오전 10시 팀 회의를 위한 발표 자료 작성',
    created_date: '2025-12-30T14:00:00Z',
    due_date: '2026-01-01T10:00:00Z',
    priority: 'high',
    category: ['업무'],
    completed: false,
    updated_at: '2025-12-30T14:00:00Z',
  },
  {
    id: '6',
    user_id: 'user-1',
    title: 'UI/UX 디자인 리뷰',
    description: '디자이너가 제출한 UI 시안 검토 및 피드백 작성',
    created_date: '2026-01-03T11:00:00Z',
    due_date: '2026-01-06T17:00:00Z',
    priority: 'high',
    category: ['업무', '디자인'],
    completed: false,
    updated_at: '2026-01-03T11:00:00Z',
  },
  {
    id: '7',
    user_id: 'user-1',
    title: '독서: 클린 코드',
    description: '클린 코드 책 3장까지 읽고 정리하기',
    created_date: '2026-01-01T20:00:00Z',
    due_date: '2026-01-08T23:59:00Z',
    priority: 'low',
    category: ['학습', '개인'],
    completed: false,
    updated_at: '2026-01-01T20:00:00Z',
  },
  {
    id: '8',
    user_id: 'user-1',
    title: '병원 예약',
    description: '정기 건강 검진 예약하기',
    created_date: '2026-01-02T16:00:00Z',
    due_date: '2026-01-04T12:00:00Z',
    priority: 'medium',
    category: ['개인', '건강'],
    completed: false,
    updated_at: '2026-01-02T16:00:00Z',
  },
];

/**
 * Mock 사용자 데이터
 */
export const mockUser = {
  id: 'user-1',
  name: '홍길동',
  email: 'hong@example.com',
};

