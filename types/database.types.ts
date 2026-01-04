/**
 * Supabase 데이터베이스 타입 정의
 * Supabase CLI로 생성된 타입을 여기에 추가할 수 있습니다.
 * 
 * 타입 생성 방법:
 * npx supabase gen types typescript --project-id YOUR_PROJECT_ID > types/database.types.ts
 */

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

/**
 * 데이터베이스 스키마 타입
 */
export interface Database {
  public: {
    Tables: {
      todos: {
        Row: {
          id: string;
          user_id: string;
          title: string;
          description: string | null;
          created_date: string;
          due_date: string | null;
          priority: 'high' | 'medium' | 'low';
          category: string[];
          completed: boolean;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          title: string;
          description?: string | null;
          created_date?: string;
          due_date?: string | null;
          priority?: 'high' | 'medium' | 'low';
          category?: string[];
          completed?: boolean;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          title?: string;
          description?: string | null;
          created_date?: string;
          due_date?: string | null;
          priority?: 'high' | 'medium' | 'low';
          category?: string[];
          completed?: boolean;
          updated_at?: string;
        };
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      [_ in never]: never;
    };
    Enums: {
      [_ in never]: never;
    };
  };
}

