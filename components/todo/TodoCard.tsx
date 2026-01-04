/**
 * TodoCard 컴포넌트
 * 개별 할 일을 카드 형태로 표시
 */

'use client';

import { Todo, PRIORITY_LABELS, PRIORITY_COLORS } from '@/types/todo';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Calendar, Clock, Edit2, Trash2 } from 'lucide-react';
import { format } from 'date-fns';
import { ko } from 'date-fns/locale';

type TodoCardProps = {
  todo: Todo;
  onToggle: (id: string) => void;
  onEdit: (todo: Todo) => void;
  onDelete: (id: string) => void;
};

/**
 * 할 일 카드 컴포넌트
 * @param todo - 할 일 데이터
 * @param onToggle - 완료 상태 토글 핸들러
 * @param onEdit - 수정 핸들러
 * @param onDelete - 삭제 핸들러
 */
export const TodoCard = ({ todo, onToggle, onEdit, onDelete }: TodoCardProps) => {
  // 마감일이 지났는지 확인
  const isOverdue = todo.due_date && !todo.completed && new Date(todo.due_date) < new Date();
  
  // 마감일 포맷팅
  const formatDueDate = (dateString: string | null) => {
    if (!dateString) return null;
    try {
      return format(new Date(dateString), 'M월 d일 (E) HH:mm', { locale: ko });
    } catch {
      return dateString;
    }
  };

  return (
    <Card className={`transition-all hover:shadow-md ${todo.completed ? 'opacity-60' : ''}`}>
      <CardHeader className="pb-3">
        <div className="flex items-start gap-3">
          {/* 완료 체크박스 */}
          <Checkbox
            checked={todo.completed}
            onCheckedChange={() => onToggle(todo.id)}
            className="mt-1"
          />
          
          <div className="flex-1 min-w-0">
            {/* 제목 */}
            <h3
              className={`text-lg font-semibold ${
                todo.completed ? 'line-through text-muted-foreground' : ''
              }`}
            >
              {todo.title}
            </h3>
            
            {/* 우선순위 및 카테고리 배지 */}
            <div className="flex flex-wrap gap-2 mt-2">
              <Badge className={PRIORITY_COLORS[todo.priority]} variant="secondary">
                {PRIORITY_LABELS[todo.priority]}
              </Badge>
              
              {todo.category.map((cat) => (
                <Badge key={cat} variant="outline">
                  {cat}
                </Badge>
              ))}
              
              {isOverdue && (
                <Badge variant="destructive" className="animate-pulse">
                  기한 초과
                </Badge>
              )}
            </div>
          </div>
        </div>
      </CardHeader>

      {/* 설명 */}
      {todo.description && (
        <CardContent className="pb-3">
          <p className="text-sm text-muted-foreground whitespace-pre-wrap">
            {todo.description}
          </p>
        </CardContent>
      )}

      <CardFooter className="flex items-center justify-between pt-3 border-t">
        {/* 마감일 정보 */}
        <div className="flex items-center gap-4 text-sm text-muted-foreground">
          {todo.due_date && (
            <div className="flex items-center gap-1">
              <Calendar className="w-4 h-4" />
              <span className={isOverdue ? 'text-destructive font-medium' : ''}>
                {formatDueDate(todo.due_date)}
              </span>
            </div>
          )}
          
          <div className="flex items-center gap-1">
            <Clock className="w-4 h-4" />
            <span>{format(new Date(todo.created_date), 'M/d')}</span>
          </div>
        </div>

        {/* 액션 버튼 */}
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => onEdit(todo)}
            className="h-8 w-8"
          >
            <Edit2 className="w-4 h-4" />
            <span className="sr-only">수정</span>
          </Button>
          
          <Button
            variant="ghost"
            size="icon"
            onClick={() => onDelete(todo.id)}
            className="h-8 w-8 text-destructive hover:text-destructive"
          >
            <Trash2 className="w-4 h-4" />
            <span className="sr-only">삭제</span>
          </Button>
        </div>
      </CardFooter>
    </Card>
  );
};

