/**
 * Supabase 설정 가이드
 * 
 * ## 환경 변수 설정 (.env.local)
 * 
 * ```
 * NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
 * NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your-anon-key
 * ```
 * 
 * ## 사용 방법
 * 
 * ### 1. 클라이언트 컴포넌트에서 사용
 * ```typescript
 * 'use client';
 * 
 * import { createClient } from '@/lib/supabase/client';
 * 
 * const MyComponent = () => {
 *   const supabase = createClient();
 *   
 *   const fetchData = async () => {
 *     const { data, error } = await supabase.from('todos').select('*');
 *   };
 * };
 * ```
 * 
 * ### 2. 서버 컴포넌트에서 사용
 * ```typescript
 * import { createClient } from '@/lib/supabase/server';
 * 
 * const MyServerComponent = async () => {
 *   const supabase = await createClient();
 *   const { data, error } = await supabase.from('todos').select('*');
 * };
 * ```
 * 
 * ### 3. API 라우트에서 사용
 * ```typescript
 * import { createClient } from '@/lib/supabase/server';
 * 
 * export async function GET() {
 *   const supabase = await createClient();
 *   const { data, error } = await supabase.from('todos').select('*');
 *   return Response.json(data);
 * }
 * ```
 * 
 * ## 데이터베이스 타입 생성
 * 
 * Supabase CLI를 사용하여 데이터베이스 스키마에서 TypeScript 타입을 자동 생성할 수 있습니다:
 * 
 * ```bash
 * npx supabase login
 * npx supabase gen types typescript --project-id YOUR_PROJECT_ID > types/database.types.ts
 * ```
 * 
 * ## Row Level Security (RLS) 정책
 * 
 * Supabase 대시보드에서 다음 RLS 정책을 설정하세요:
 * 
 * ### todos 테이블
 * 
 * 1. SELECT: 사용자는 자신의 todos만 조회 가능
 * ```sql
 * CREATE POLICY "Users can view own todos"
 * ON todos FOR SELECT
 * USING (auth.uid() = user_id);
 * ```
 * 
 * 2. INSERT: 사용자는 자신의 todos만 생성 가능
 * ```sql
 * CREATE POLICY "Users can create own todos"
 * ON todos FOR INSERT
 * WITH CHECK (auth.uid() = user_id);
 * ```
 * 
 * 3. UPDATE: 사용자는 자신의 todos만 수정 가능
 * ```sql
 * CREATE POLICY "Users can update own todos"
 * ON todos FOR UPDATE
 * USING (auth.uid() = user_id);
 * ```
 * 
 * 4. DELETE: 사용자는 자신의 todos만 삭제 가능
 * ```sql
 * CREATE POLICY "Users can delete own todos"
 * ON todos FOR DELETE
 * USING (auth.uid() = user_id);
 * ```
 */

export {};

