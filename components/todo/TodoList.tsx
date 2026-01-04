/**
 * TodoList 컴포넌트
 * 할 일 목록을 표시
 */

'use client';

import { Todo } from '@/types/todo';
import { TodoCard } from './TodoCard';
import { ClipboardList } from 'lucide-react';

type TodoListProps = {
  todos: Todo[];
  onToggle: (id: string) => void;
  onEdit: (todo: Todo) => void;
  onDelete: (id: string) => void;
  isLoading?: boolean;
};

/**
 * 할 일 목록 컴포넌트
 * @param todos - 표시할 할 일 배열
 * @param onToggle - 완료 상태 토글 핸들러
 * @param onEdit - 수정 핸들러
 * @param onDelete - 삭제 핸들러
 * @param isLoading - 로딩 상태
 */
export const TodoList = ({ todos, onToggle, onEdit, onDelete, isLoading }: TodoListProps) => {
  // 로딩 상태
  if (isLoading) {
    return (
      <div className="space-y-4">
        {[...Array(3)].map((_, i) => (
          <div
            key={i}
            className="h-40 bg-muted animate-pulse rounded-lg"
            aria-label="로딩 중"
          />
        ))}
      </div>
    );
  }

  // 빈 상태
  if (todos.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
        <ClipboardList className="h-12 w-12 text-muted-foreground mb-4" />
        <h3 className="text-lg font-semibold mb-2">할 일이 없습니다</h3>
        <p className="text-sm text-muted-foreground">새로운 할 일을 추가하거나 AI로 자동 생성해보세요</p>
      </div>
    );
  }

  // 완료된 할 일과 미완료 할 일 분리
  const incompleteTodos = todos.filter((todo) => !todo.completed);
  const completedTodos = todos.filter((todo) => todo.completed);

  return (
    <div className="space-y-6">
      {/* 진행 중인 할 일 */}
      {incompleteTodos.length > 0 && (
        <div className="space-y-3">
          <h2 className="text-sm font-medium text-muted-foreground">
            진행 중 ({incompleteTodos.length})
          </h2>
          <div className="space-y-3">
            {incompleteTodos.map((todo) => (
              <TodoCard
                key={todo.id}
                todo={todo}
                onToggle={onToggle}
                onEdit={onEdit}
                onDelete={onDelete}
              />
            ))}
          </div>
        </div>
      )}

      {/* 완료된 할 일 */}
      {completedTodos.length > 0 && (
        <div className="space-y-3">
          <h2 className="text-sm font-medium text-muted-foreground">
            완료됨 ({completedTodos.length})
          </h2>
          <div className="space-y-3">
            {completedTodos.map((todo) => (
              <TodoCard
                key={todo.id}
                todo={todo}
                onToggle={onToggle}
                onEdit={onEdit}
                onDelete={onDelete}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

