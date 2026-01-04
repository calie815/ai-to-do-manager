/**
 * TodoForm 컴포넌트
 * 할 일 추가 및 수정 폼
 */

'use client';

import { useState } from 'react';
import { Todo, Priority, DEFAULT_CATEGORIES } from '@/types/todo';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Badge } from '@/components/ui/badge';
import { CalendarIcon, X, Clock } from 'lucide-react';
import { format } from 'date-fns';
import { ko } from 'date-fns/locale';
import { Input } from '@/components/ui/input';

type TodoFormProps = {
  initialData?: Todo;
  onSubmit: (data: TodoFormData) => void | Promise<void>;
  onCancel?: () => void;
  isSubmitting?: boolean;
};

export type TodoFormData = {
  title: string;
  description: string;
  due_date: string | null;
  priority: Priority;
  category: string[];
  completed: boolean;
};

/**
 * 할 일 추가/수정 폼 컴포넌트
 * @param initialData - 수정 시 초기 데이터
 * @param onSubmit - 폼 제출 핸들러
 * @param onCancel - 취소 핸들러
 * @param isSubmitting - 제출 중 상태
 */
export const TodoForm = ({ initialData, onSubmit, onCancel, isSubmitting }: TodoFormProps) => {
  const [title, setTitle] = useState(initialData?.title || '');
  const [description, setDescription] = useState(initialData?.description || '');
  const [dueDate, setDueDate] = useState<Date | undefined>(
    initialData?.due_date ? new Date(initialData.due_date) : undefined
  );
  const [timeValue, setTimeValue] = useState(
    initialData?.due_date
      ? format(new Date(initialData.due_date), 'HH:mm')
      : '09:00'
  );
  const [priority, setPriority] = useState<Priority>(initialData?.priority || 'medium');
  const [selectedCategories, setSelectedCategories] = useState<string[]>(
    initialData?.category || []
  );
  const [newCategory, setNewCategory] = useState('');

  // 카테고리 추가
  const handleAddCategory = (category: string) => {
    const trimmed = category.trim();
    if (trimmed && !selectedCategories.includes(trimmed)) {
      setSelectedCategories([...selectedCategories, trimmed]);
      setNewCategory('');
    }
  };

  // 카테고리 제거
  const handleRemoveCategory = (category: string) => {
    setSelectedCategories(selectedCategories.filter((cat) => cat !== category));
  };

  // 폼 제출
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!title.trim()) {
      alert('할 일 제목을 입력해주세요.');
      return;
    }

    // 마감일과 시간 결합
    let finalDueDate: Date | null = null;
    if (dueDate) {
      const [hours, minutes] = timeValue.split(':');
      const dateWithTime = new Date(dueDate);
      dateWithTime.setHours(parseInt(hours, 10), parseInt(minutes, 10), 0, 0);
      finalDueDate = dateWithTime;
    }

    const formData: TodoFormData = {
      title: title.trim(),
      description: description.trim(),
      due_date: finalDueDate ? finalDueDate.toISOString() : null,
      priority,
      category: selectedCategories,
      completed: initialData?.completed || false,
    };

    await onSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* 제목 */}
      <div className="space-y-2">
        <Label htmlFor="title">
          제목 <span className="text-destructive">*</span>
        </Label>
        <Input
          id="title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="할 일 제목을 입력하세요"
          required
          disabled={isSubmitting}
        />
      </div>

      {/* 설명 */}
      <div className="space-y-2">
        <Label htmlFor="description">설명</Label>
        <Textarea
          id="description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="상세 설명을 입력하세요 (선택)"
          rows={4}
          disabled={isSubmitting}
        />
      </div>

      {/* 마감일 */}
      <div className="space-y-2">
        <Label>마감일</Label>
        <Popover>
          <PopoverTrigger asChild>
            <Button
              variant="outline"
              className="w-full justify-start text-left font-normal"
              disabled={isSubmitting}
            >
              <CalendarIcon className="mr-2 h-4 w-4" />
              {dueDate ? (
                format(dueDate, 'PPP HH:mm', { locale: ko })
              ) : (
                <span className="text-muted-foreground">마감일 선택 (선택)</span>
              )}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0" align="start">
            <Calendar
              mode="single"
              selected={dueDate}
              onSelect={(date) => {
                if (date) {
                  // 시간 유지하면서 날짜만 변경
                  const currentDate = dueDate || new Date();
                  const [hours, minutes] = timeValue.split(':');
                  date.setHours(parseInt(hours, 10), parseInt(minutes, 10));
                  setDueDate(date);
                } else {
                  setDueDate(undefined);
                }
              }}
              locale={ko}
              initialFocus
            />
            {dueDate && (
              <div className="p-3 border-t space-y-3">
                <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-muted-foreground" />
                  <Input
                    type="time"
                    value={timeValue}
                    onChange={(e) => {
                      setTimeValue(e.target.value);
                      const [hours, minutes] = e.target.value.split(':');
                      const newDate = new Date(dueDate);
                      newDate.setHours(parseInt(hours, 10), parseInt(minutes, 10));
                      setDueDate(newDate);
                    }}
                    className="w-full"
                  />
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setDueDate(undefined);
                    setTimeValue('09:00');
                  }}
                  className="w-full"
                >
                  마감일 제거
                </Button>
              </div>
            )}
            {!dueDate && (
              <div className="p-3 border-t">
                <div className="flex items-center gap-2 mb-2">
                  <Clock className="h-4 w-4 text-muted-foreground" />
                  <Input
                    type="time"
                    value={timeValue}
                    onChange={(e) => setTimeValue(e.target.value)}
                    className="w-full"
                  />
                </div>
              </div>
            )}
          </PopoverContent>
        </Popover>
      </div>

      {/* 우선순위 */}
      <div className="space-y-2">
        <Label htmlFor="priority">우선순위</Label>
        <Select value={priority} onValueChange={(value) => setPriority(value as Priority)} disabled={isSubmitting}>
          <SelectTrigger id="priority">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="high">높음</SelectItem>
            <SelectItem value="medium">중간</SelectItem>
            <SelectItem value="low">낮음</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* 카테고리 */}
      <div className="space-y-2">
        <Label>카테고리</Label>
        
        {/* 선택된 카테고리 */}
        {selectedCategories.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {selectedCategories.map((cat) => (
              <Badge key={cat} variant="secondary" className="gap-1">
                {cat}
                <button
                  type="button"
                  onClick={() => handleRemoveCategory(cat)}
                  className="ml-1 hover:text-destructive"
                  disabled={isSubmitting}
                >
                  <X className="h-3 w-3" />
                </button>
              </Badge>
            ))}
          </div>
        )}

        {/* 기본 카테고리 선택 */}
        <div className="flex flex-wrap gap-2">
          {DEFAULT_CATEGORIES.filter((cat) => !selectedCategories.includes(cat)).map((cat) => (
            <Badge
              key={cat}
              variant="outline"
              className="cursor-pointer hover:bg-primary hover:text-primary-foreground"
              onClick={() => !isSubmitting && handleAddCategory(cat)}
            >
              + {cat}
            </Badge>
          ))}
        </div>

        {/* 커스텀 카테고리 추가 */}
        <div className="flex gap-2">
          <Input
            value={newCategory}
            onChange={(e) => setNewCategory(e.target.value)}
            placeholder="직접 입력"
            onKeyPress={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                handleAddCategory(newCategory);
              }
            }}
            disabled={isSubmitting}
          />
          <Button
            type="button"
            variant="secondary"
            onClick={() => handleAddCategory(newCategory)}
            disabled={isSubmitting || !newCategory.trim()}
          >
            추가
          </Button>
        </div>
      </div>

      {/* 버튼 */}
      <div className="flex gap-2 pt-4">
        {onCancel && (
          <Button type="button" variant="outline" onClick={onCancel} disabled={isSubmitting} className="flex-1">
            취소
          </Button>
        )}
        <Button type="submit" disabled={isSubmitting || !title.trim()} className="flex-1">
          {isSubmitting ? '저장 중...' : initialData ? '수정하기' : '추가하기'}
        </Button>
      </div>
    </form>
  );
};

