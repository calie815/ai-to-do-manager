/**
 * Toolbar 컴포넌트
 * 검색, 필터, 정렬 기능 제공
 */

'use client';

import { Search, SlidersHorizontal } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuCheckboxItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Priority } from '@/types/todo';

type ToolbarProps = {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  selectedStatus: 'all' | 'in_progress' | 'completed' | 'overdue';
  onStatusChange: (status: 'all' | 'in_progress' | 'completed' | 'overdue') => void;
  selectedPriorities: Priority[];
  onPriorityToggle: (priority: Priority) => void;
  selectedCategories: string[];
  onCategoryToggle: (category: string) => void;
  sortBy: 'priority' | 'due_date' | 'created_date' | 'title';
  onSortChange: (sort: 'priority' | 'due_date' | 'created_date' | 'title') => void;
  availableCategories: string[];
};

/**
 * 할 일 검색, 필터, 정렬 툴바 컴포넌트
 */
export const Toolbar = ({
  searchQuery,
  onSearchChange,
  selectedStatus,
  onStatusChange,
  selectedPriorities,
  onPriorityToggle,
  selectedCategories,
  onCategoryToggle,
  sortBy,
  onSortChange,
  availableCategories,
}: ToolbarProps) => {
  return (
    <div className="space-y-4">
      {/* 검색 및 정렬 */}
      <div className="flex flex-col sm:flex-row gap-3">
        {/* 검색 입력 */}
        <div className="relative flex-1">
          <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="할 일 검색..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            className="pl-9"
          />
        </div>

        {/* 정렬 */}
        <Select value={sortBy} onValueChange={(value) => onSortChange(value as typeof sortBy)}>
          <SelectTrigger className="w-full sm:w-[180px]">
            <SelectValue placeholder="정렬 기준" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="priority">우선순위순</SelectItem>
            <SelectItem value="due_date">마감일순</SelectItem>
            <SelectItem value="created_date">생성일순</SelectItem>
            <SelectItem value="title">제목순</SelectItem>
          </SelectContent>
        </Select>

        {/* 필터 버튼 */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" className="w-full sm:w-auto">
              <SlidersHorizontal className="mr-2 h-4 w-4" />
              필터
              {(selectedPriorities.length > 0 || selectedCategories.length > 0) && (
                <span className="ml-2 rounded-full bg-primary px-2 py-0.5 text-xs text-primary-foreground">
                  {selectedPriorities.length + selectedCategories.length}
                </span>
              )}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent className="w-56" align="end">
            {/* 우선순위 필터 */}
            <DropdownMenuLabel>우선순위</DropdownMenuLabel>
            <DropdownMenuCheckboxItem
              checked={selectedPriorities.includes('high')}
              onCheckedChange={() => onPriorityToggle('high')}
            >
              높음
            </DropdownMenuCheckboxItem>
            <DropdownMenuCheckboxItem
              checked={selectedPriorities.includes('medium')}
              onCheckedChange={() => onPriorityToggle('medium')}
            >
              중간
            </DropdownMenuCheckboxItem>
            <DropdownMenuCheckboxItem
              checked={selectedPriorities.includes('low')}
              onCheckedChange={() => onPriorityToggle('low')}
            >
              낮음
            </DropdownMenuCheckboxItem>

            <DropdownMenuSeparator />

            {/* 카테고리 필터 */}
            <DropdownMenuLabel>카테고리</DropdownMenuLabel>
            {availableCategories.map((category) => (
              <DropdownMenuCheckboxItem
                key={category}
                checked={selectedCategories.includes(category)}
                onCheckedChange={() => onCategoryToggle(category)}
              >
                {category}
              </DropdownMenuCheckboxItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* 상태 탭 */}
      <div className="flex gap-2 overflow-x-auto pb-2">
        <Button
          variant={selectedStatus === 'all' ? 'default' : 'outline'}
          size="sm"
          onClick={() => onStatusChange('all')}
        >
          전체
        </Button>
        <Button
          variant={selectedStatus === 'in_progress' ? 'default' : 'outline'}
          size="sm"
          onClick={() => onStatusChange('in_progress')}
        >
          진행 중
        </Button>
        <Button
          variant={selectedStatus === 'completed' ? 'default' : 'outline'}
          size="sm"
          onClick={() => onStatusChange('completed')}
        >
          완료
        </Button>
        <Button
          variant={selectedStatus === 'overdue' ? 'default' : 'outline'}
          size="sm"
          onClick={() => onStatusChange('overdue')}
        >
          지연
        </Button>
      </div>
    </div>
  );
};

