/**
 * 메인 페이지
 * 할 일 관리 대시보드
 */

'use client';

import { useState, useMemo, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Header } from '@/components/layout/Header';
import { Toolbar } from '@/components/layout/Toolbar';
import { TodoList } from '@/components/todo/TodoList';
import { TodoForm, TodoFormData } from '@/components/todo/TodoForm';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Plus, Sparkles } from 'lucide-react';
import { Todo, Priority } from '@/types/todo';
import { useAuth } from '@/hooks/use-auth';
import { fetchTodos, createTodo, updateTodo, deleteTodo, toggleTodoComplete } from '@/lib/api/todos';
import { useToast } from '@/hooks/use-toast';
import { AIGenerateTodoDialog } from '@/components/todo/AIGenerateTodoDialog';
import { AIAnalyzeSection } from '@/components/todo/AIAnalyzeSection';

/**
 * 메인 페이지 컴포넌트
 */
const HomePage = () => {
  const router = useRouter();
  const { user, loading, signOut } = useAuth();
  const { toast } = useToast();
  
  // 상태 관리 (조건부 return 이전에 모든 Hook 호출)
  const [todos, setTodos] = useState<Todo[]>([]);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isAIGenerateDialogOpen, setIsAIGenerateDialogOpen] = useState(false);
  const [editingTodo, setEditingTodo] = useState<Todo | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // 필터 및 정렬 상태
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStatus, setSelectedStatus] = useState<'all' | 'in_progress' | 'completed' | 'overdue'>('all');
  const [selectedPriorities, setSelectedPriorities] = useState<Priority[]>([]);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [sortBy, setSortBy] = useState<'priority' | 'due_date' | 'created_date' | 'title'>('created_date');

  // 할 일 목록 로드
  const loadTodos = async () => {
    try {
      setIsLoading(true);
      const data = await fetchTodos();
      setTodos(data);
    } catch (error) {
      console.error('할 일 목록 로드 오류:', error);
      toast({
        variant: 'destructive',
        title: '오류',
        description: error instanceof Error ? error.message : '할 일 목록을 불러오는데 실패했습니다.',
      });
    } finally {
      setIsLoading(false);
    }
  };

  // 사용 가능한 카테고리 추출 (조건부 return 이전에 호출)
  const availableCategories = useMemo(() => {
    const categories = new Set<string>();
    todos.forEach((todo) => {
      todo.category.forEach((cat) => categories.add(cat));
    });
    return Array.from(categories).sort();
  }, [todos]);

  // 필터링 및 정렬된 할 일 목록 (조건부 return 이전에 호출)
  const filteredAndSortedTodos = useMemo(() => {
    let filtered = [...todos];

    // 검색 필터 (제목 기준)
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter((todo) => todo.title.toLowerCase().includes(query));
    }

    // 상태 필터
    if (selectedStatus !== 'all') {
      const now = new Date();
      filtered = filtered.filter((todo) => {
        if (selectedStatus === 'completed') return todo.completed;
        if (selectedStatus === 'in_progress') {
          return !todo.completed && (!todo.due_date || new Date(todo.due_date) >= now);
        }
        if (selectedStatus === 'overdue') {
          return !todo.completed && todo.due_date && new Date(todo.due_date) < now;
        }
        return true;
      });
    }

    // 우선순위 필터
    if (selectedPriorities.length > 0) {
      filtered = filtered.filter((todo) => selectedPriorities.includes(todo.priority));
    }

    // 카테고리 필터
    if (selectedCategories.length > 0) {
      filtered = filtered.filter((todo) =>
        todo.category.some((cat) => selectedCategories.includes(cat))
      );
    }

    // 정렬
    filtered.sort((a, b) => {
      if (sortBy === 'priority') {
        const priorityOrder = { high: 0, medium: 1, low: 2 };
        return priorityOrder[a.priority] - priorityOrder[b.priority];
      }
      if (sortBy === 'due_date') {
        if (!a.due_date) return 1;
        if (!b.due_date) return -1;
        return new Date(a.due_date).getTime() - new Date(b.due_date).getTime();
      }
      if (sortBy === 'created_date') {
        return new Date(b.created_date).getTime() - new Date(a.created_date).getTime();
      }
      if (sortBy === 'title') {
        return a.title.localeCompare(b.title, 'ko');
      }
      return 0;
    });

    return filtered;
  }, [todos, searchQuery, selectedStatus, selectedPriorities, selectedCategories, sortBy]);

  // 초기 데이터 로드
  useEffect(() => {
    if (user) {
      loadTodos();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id]);
  
  // 인증 상태 확인 및 리다이렉트
  useEffect(() => {
    if (!loading && !user) {
      // 로그인하지 않은 사용자는 로그인 페이지로 리다이렉트
      router.push('/login');
    }
  }, [user, loading, router]);

  // 로딩 중이거나 사용자가 없으면 로딩 화면 표시
  if (loading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">로딩 중...</p>
        </div>
      </div>
    );
  }
  
  // 사용자 정보 추출
  const userName = user.user_metadata?.full_name || user.email?.split('@')[0] || '사용자';
  const userEmail = user.email || '';

  // 할 일 토글 (완료/미완료)
  const handleToggleTodo = async (id: string) => {
    const todo = todos.find((t) => t.id === id);
    if (!todo) return;

    try {
      setIsSubmitting(true);
      const updatedTodo = await toggleTodoComplete(id, !todo.completed);
      // 목록 갱신
      await loadTodos();
      toast({
        title: '완료',
        description: updatedTodo.completed ? '할 일을 완료했습니다.' : '할 일을 미완료로 변경했습니다.',
      });
    } catch (error) {
      console.error('할 일 토글 오류:', error);
      toast({
        variant: 'destructive',
        title: '오류',
        description: error instanceof Error ? error.message : '할 일 상태를 변경하는데 실패했습니다.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  // 할 일 추가
  const handleAddTodo = async (data: TodoFormData) => {
    try {
      setIsSubmitting(true);
      await createTodo(data);
      // 목록 갱신
      await loadTodos();
      setIsAddDialogOpen(false);
      toast({
        title: '성공',
        description: '할 일이 추가되었습니다.',
      });
    } catch (error) {
      console.error('할 일 추가 오류:', error);
      toast({
        variant: 'destructive',
        title: '오류',
        description: error instanceof Error ? error.message : '할 일을 추가하는데 실패했습니다.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  // AI 생성 성공 시 처리
  const handleAIGenerateSuccess = (data: TodoFormData) => {
    // 생성된 데이터로 즉시 추가
    handleAddTodo(data);
  };

  // 할 일 수정
  const handleEditTodo = (todo: Todo) => {
    setEditingTodo(todo);
  };

  const handleUpdateTodo = async (data: TodoFormData) => {
    if (!editingTodo) return;

    try {
      setIsSubmitting(true);
      await updateTodo(editingTodo.id, data);
      // 목록 갱신
      await loadTodos();
      setEditingTodo(null);
      toast({
        title: '성공',
        description: '할 일이 수정되었습니다.',
      });
    } catch (error) {
      console.error('할 일 수정 오류:', error);
      toast({
        variant: 'destructive',
        title: '오류',
        description: error instanceof Error ? error.message : '할 일을 수정하는데 실패했습니다.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  // 할 일 삭제
  const handleDeleteTodo = async (id: string) => {
    if (!confirm('정말 이 할 일을 삭제하시겠습니까?')) {
      return;
    }

    try {
      setIsSubmitting(true);
      await deleteTodo(id);
      // 목록 갱신
      await loadTodos();
      toast({
        title: '성공',
        description: '할 일이 삭제되었습니다.',
      });
    } catch (error) {
      console.error('할 일 삭제 오류:', error);
      toast({
        variant: 'destructive',
        title: '오류',
        description: error instanceof Error ? error.message : '할 일을 삭제하는데 실패했습니다.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  // 우선순위 필터 토글
  const handlePriorityToggle = (priority: Priority) => {
    setSelectedPriorities((prev) =>
      prev.includes(priority) ? prev.filter((p) => p !== priority) : [...prev, priority]
    );
  };

  // 카테고리 필터 토글
  const handleCategoryToggle = (category: string) => {
    setSelectedCategories((prev) =>
      prev.includes(category) ? prev.filter((c) => c !== category) : [...prev, category]
    );
  };

  // 로그아웃 핸들러
  const handleLogout = async () => {
    if (confirm('로그아웃 하시겠습니까?')) {
      try {
        await signOut();
      } catch (error) {
        console.error('로그아웃 오류:', error);
      }
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50/50 via-white to-purple-50/50 dark:from-gray-950 dark:via-gray-900 dark:to-gray-950">
      {/* 헤더 */}
      <Header userName={userName} userEmail={userEmail} onLogout={handleLogout} />

      {/* 메인 컨텐츠 */}
      <main className="container py-6 space-y-6">
        {/* 툴바 */}
        <Toolbar
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          selectedStatus={selectedStatus}
          onStatusChange={setSelectedStatus}
          selectedPriorities={selectedPriorities}
          onPriorityToggle={handlePriorityToggle}
          selectedCategories={selectedCategories}
          onCategoryToggle={handleCategoryToggle}
          sortBy={sortBy}
          onSortChange={setSortBy}
          availableCategories={availableCategories}
        />

        {/* 할 일 목록 및 폼 */}
        <div className="grid lg:grid-cols-3 gap-6">
          {/* 왼쪽: 할 일 목록 */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold">
                할 일 목록
                <span className="ml-2 text-sm font-normal text-muted-foreground">
                  ({filteredAndSortedTodos.length}개)
                </span>
              </h2>
            </div>

            <TodoList
              todos={filteredAndSortedTodos}
              onToggle={handleToggleTodo}
              onEdit={handleEditTodo}
              onDelete={handleDeleteTodo}
              isLoading={isLoading || isSubmitting}
            />
          </div>

          {/* 오른쪽: 할 일 추가 폼 및 액션 버튼 */}
          <div className="space-y-4">
            {/* 빠른 액션 버튼 */}
            <div className="grid gap-3">
              <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
                <DialogTrigger asChild>
                  <Button size="lg" className="w-full">
                    <Plus className="mr-2 h-5 w-5" />
                    할 일 추가
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                  <DialogHeader>
                    <DialogTitle>새 할 일 추가</DialogTitle>
                  </DialogHeader>
                  <TodoForm
                    onSubmit={handleAddTodo}
                    onCancel={() => setIsAddDialogOpen(false)}
                    isSubmitting={isSubmitting}
                  />
                </DialogContent>
              </Dialog>

              <Button
                variant="outline"
                size="lg"
                className="w-full"
                onClick={() => setIsAIGenerateDialogOpen(true)}
                disabled={isSubmitting}
              >
                <Sparkles className="mr-2 h-5 w-5" />
                AI로 생성
              </Button>
            </div>

            {/* AI 요약 및 분석 */}
            <AIAnalyzeSection />

            {/* 통계 카드 */}
            <div className="rounded-lg border bg-card p-6 space-y-4">
              <h3 className="font-semibold">빠른 통계</h3>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">전체</span>
                  <span className="font-semibold">{todos.length}개</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">진행 중</span>
                  <span className="font-semibold text-primary">
                    {todos.filter((t) => !t.completed).length}개
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">완료</span>
                  <span className="font-semibold text-green-600 dark:text-green-400">
                    {todos.filter((t) => t.completed).length}개
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">완료율</span>
                  <span className="font-semibold">
                    {todos.length > 0
                      ? Math.round((todos.filter((t) => t.completed).length / todos.length) * 100)
                      : 0}
                    %
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* 할 일 수정 다이얼로그 */}
      {editingTodo && (
        <Dialog open={!!editingTodo} onOpenChange={(open) => !open && setEditingTodo(null)}>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>할 일 수정</DialogTitle>
            </DialogHeader>
            <TodoForm
              initialData={editingTodo}
              onSubmit={handleUpdateTodo}
              onCancel={() => setEditingTodo(null)}
              isSubmitting={isSubmitting}
            />
          </DialogContent>
        </Dialog>
      )}

      {/* AI 할 일 생성 다이얼로그 */}
      <AIGenerateTodoDialog
        open={isAIGenerateDialogOpen}
        onOpenChange={setIsAIGenerateDialogOpen}
        onSuccess={handleAIGenerateSuccess}
      />
    </div>
  );
};

export default HomePage;
