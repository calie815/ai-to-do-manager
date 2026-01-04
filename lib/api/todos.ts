/**
 * Todos API 함수
 * Supabase todos 테이블과 통신하는 함수들
 */

'use client';

import { createClient } from '@/lib/supabase/client';
import { Todo, Priority } from '@/types/todo';

/**
 * 모든 할 일 조회 (현재 사용자)
 */
export const fetchTodos = async (): Promise<Todo[]> => {
  const supabase = createClient();
  
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) {
    console.error('인증 오류:', authError);
    throw new Error('인증이 필요합니다.');
  }

  const { data, error } = await supabase
    .from('todos')
    .select('*')
    .eq('user_id', user.id)
    .order('created_date', { ascending: false });

  if (error) {
    console.error('할 일 조회 오류:', {
      message: error.message,
      details: error.details,
      hint: error.hint,
      code: error.code,
    });
    
    // 더 구체적인 오류 메시지 제공
    if (error.code === 'PGRST116') {
      throw new Error('할 일 목록이 비어있습니다.');
    } else if (error.message.includes('relation') && error.message.includes('does not exist')) {
      throw new Error('데이터베이스 테이블이 존재하지 않습니다. 관리자에게 문의하세요.');
    } else if (error.message.includes('permission denied') || error.message.includes('RLS')) {
      throw new Error('할 일 목록에 접근할 권한이 없습니다.');
    }
    
    throw new Error(error.message || '할 일 목록을 불러오는데 실패했습니다.');
  }

  return (data || []) as Todo[];
};

/**
 * 할 일 생성
 */
export const createTodo = async (todoData: Omit<Todo, 'id' | 'user_id' | 'created_date' | 'updated_at'>): Promise<Todo> => {
  const supabase = createClient();
  
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    throw new Error('인증이 필요합니다.');
  }

  const { data, error } = await supabase
    .from('todos')
    .insert({
      user_id: user.id,
      title: todoData.title,
      description: todoData.description || null,
      due_date: todoData.due_date || null,
      priority: todoData.priority,
      category: todoData.category || [],
      completed: todoData.completed || false,
    })
    .select()
    .single();

  if (error) {
    console.error('할 일 생성 오류:', error);
    throw new Error('할 일을 생성하는데 실패했습니다.');
  }

  return data as Todo;
};

/**
 * 할 일 수정
 */
export const updateTodo = async (id: string, updates: Partial<Omit<Todo, 'id' | 'user_id' | 'created_date'>>): Promise<Todo> => {
  const supabase = createClient();
  
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    throw new Error('인증이 필요합니다.');
  }

  const { data, error } = await supabase
    .from('todos')
    .update({
      ...updates,
      updated_at: new Date().toISOString(),
    })
    .eq('id', id)
    .eq('user_id', user.id) // 본인의 할 일만 수정 가능
    .select()
    .single();

  if (error) {
    console.error('할 일 수정 오류:', error);
    if (error.code === 'PGRST116') {
      throw new Error('할 일을 찾을 수 없거나 수정 권한이 없습니다.');
    }
    throw new Error('할 일을 수정하는데 실패했습니다.');
  }

  return data as Todo;
};

/**
 * 할 일 삭제
 */
export const deleteTodo = async (id: string): Promise<void> => {
  const supabase = createClient();
  
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    throw new Error('인증이 필요합니다.');
  }

  const { error } = await supabase
    .from('todos')
    .delete()
    .eq('id', id)
    .eq('user_id', user.id); // 본인의 할 일만 삭제 가능

  if (error) {
    console.error('할 일 삭제 오류:', error);
    throw new Error('할 일을 삭제하는데 실패했습니다.');
  }
};

/**
 * 할 일 완료 상태 토글
 */
export const toggleTodoComplete = async (id: string, completed: boolean): Promise<Todo> => {
  return updateTodo(id, { completed });
};

