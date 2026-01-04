/**
 * AI 할 일 생성 API Route
 * 자연어 입력을 구조화된 할 일 데이터로 변환
 */

import { google } from '@ai-sdk/google';
import { generateObject } from 'ai';
import { z } from 'zod';
import { NextRequest, NextResponse } from 'next/server';

// 구조화된 할 일 데이터 스키마
const todoSchema = z.object({
  title: z.string().describe('할 일 제목'),
  description: z.string().optional().describe('할 일 설명'),
  due_date: z.string().describe('마감일 (YYYY-MM-DD 형식)'),
  due_time: z.string().optional().describe('마감 시간 (HH:mm 형식, 없으면 09:00)'),
  priority: z.enum(['high', 'medium', 'low']).describe('우선순위 (high/medium/low)'),
  category: z.array(z.string()).default([]).describe('카테고리 배열 (예: ["업무", "개인"])'),
});

/**
 * POST /api/ai/generate-todo
 * 자연어 입력을 구조화된 할 일 데이터로 변환
 */
export async function POST(request: NextRequest) {
  try {
    // 환경 변수 확인
    const apiKey = process.env.GOOGLE_GENERATIVE_AI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: 'Google Generative AI API Key가 설정되지 않았습니다.' },
        { status: 500 }
      );
    }

    // 요청 본문 파싱
    const body = await request.json();
    const { text } = body;

    // 입력 검증
    if (!text || typeof text !== 'string') {
      return NextResponse.json(
        { error: '자연어 텍스트를 입력해주세요.' },
        { status: 400 }
      );
    }

    // 전처리: 앞뒤 공백 제거, 연속된 공백을 하나로 통합, 대소문자 정규화
    const trimmedText = text.trim();
    const normalizedText = trimmedText.replace(/\s+/g, ' '); // 연속된 공백을 하나로 통합

    // 빈 문자열 체크 (전처리 후)
    if (normalizedText.length === 0) {
      return NextResponse.json(
        { error: '할 일을 입력해주세요. (최소 2자 이상)' },
        { status: 400 }
      );
    }

    // 최소 길이 제한 (2자)
    if (normalizedText.length < 2) {
      return NextResponse.json(
        { error: '할 일은 최소 2자 이상 입력해주세요.' },
        { status: 400 }
      );
    }

    // 최대 길이 제한 (500자)
    if (normalizedText.length > 500) {
      return NextResponse.json(
        { error: '할 일은 최대 500자까지 입력 가능합니다. (현재: ' + normalizedText.length + '자)' },
        { status: 400 }
      );
    }

    // 특수 문자나 이모지 처리 (경고만, 차단하지 않음)
    // 실제로는 이모지도 허용하되, AI가 처리할 수 있도록 전달
    const processedText = normalizedText;

    // 현재 날짜 및 시간 정보 제공
    const now = new Date();
    const currentDate = now.toISOString().split('T')[0]; // YYYY-MM-DD
    const currentTime = now.toTimeString().split(' ')[0].slice(0, 5); // HH:mm
    const currentDayOfWeek = now.toLocaleDateString('ko-KR', { weekday: 'long' });

    // Gemini API를 사용하여 구조화된 데이터 생성
    const { object } = await generateObject({
      model: google('gemini-2.0-flash-exp'),
      schema: todoSchema,
      prompt: `다음 자연어 입력을 할 일 데이터로 변환해주세요.

현재 정보:
- 현재 날짜: ${currentDate} (${currentDayOfWeek})
- 현재 시간: ${currentTime}

입력 텍스트: "${processedText}"

변환 규칙을 정확히 따라주세요:

1. 제목: 핵심 동작을 간결하게 표현 (10자 이내 권장)

2. 설명: 입력 텍스트의 상세 내용 (있는 경우, 없으면 빈 문자열)

3. 날짜 추출 규칙 (반드시 준수):
   - "오늘" → ${currentDate}
   - "내일" → 현재 날짜 + 1일
   - "모레" → 현재 날짜 + 2일
   - "이번 주 금요일" → 가장 가까운 금요일 (이미 지났으면 다음 금요일)
   - "다음 주 월요일" → 다음 주의 월요일
   - 구체적인 날짜가 명시되면 해당 날짜 사용 (YYYY-MM-DD 형식)
   - 날짜가 없으면 ${currentDate} (오늘) 사용

4. 시간 추출 규칙 (반드시 준수):
   - "아침" → 09:00
   - "점심" → 12:00
   - "오후" → 14:00 (구체적인 시간이 있으면 해당 시간 사용)
   - "저녁" → 18:00
   - "밤" → 21:00
   - "오전/AM", "오후/PM" + 구체적 시간 → 해당 시간 (예: "오후 3시" → 15:00)
   - "정오", "noon" → 12:00
   - "자정", "midnight" → 00:00
   - 시간이 없으면 "09:00" 기본값

5. 우선순위 판단 규칙 (반드시 준수):
   - high: "급하게", "중요한", "빨리", "꼭", "반드시" 키워드가 있을 때
   - medium: "보통", "적당히" 키워드가 있거나, 키워드가 없을 때
   - low: "여유롭게", "천천히", "언젠가" 키워드가 있을 때

6. 카테고리 분류 규칙 (반드시 준수):
   - 업무: "회의", "보고서", "프로젝트", "업무" 키워드가 있을 때 → ["업무"]
   - 개인: "쇼핑", "친구", "가족", "개인" 키워드가 있을 때 → ["개인"]
   - 건강: "운동", "병원", "건강", "요가" 키워드가 있을 때 → ["건강"]
   - 학습: "공부", "책", "강의", "학습" 키워드가 있을 때 → ["학습"]
   - 여러 카테고리가 해당되면 배열로 반환 (예: ["업무", "학습"])
   - 해당 키워드가 없으면 [] (빈 배열)

7. 출력 형식:
   - 반드시 JSON 형식으로 응답
   - due_date는 YYYY-MM-DD 형식 (예: "2026-01-16")
   - due_time은 HH:mm 형식 (예: "15:00", 시간이 없으면 "09:00")
   - priority는 "high", "medium", "low" 중 하나
   - category는 문자열 배열

위 규칙을 정확히 따라 JSON 형식으로 응답해주세요.`,
    });

    // 시간이 없으면 기본값 설정
    const dueTime = object.due_time || '09:00';

    // 후처리: 생성된 날짜가 과거인지 확인
    const dueDate = new Date(object.due_date);
    const nowForComparison = new Date();
    nowForComparison.setHours(0, 0, 0, 0); // 시간 부분 제거하여 날짜만 비교
    const dueDateOnly = new Date(dueDate);
    dueDateOnly.setHours(0, 0, 0, 0);

    // 과거 날짜인 경우 오늘로 변경 (오늘은 허용)
    let finalDueDate = dueDate;
    if (dueDateOnly < nowForComparison) {
      finalDueDate = new Date(now);
      finalDueDate.setHours(0, 0, 0, 0);
    }

    // 후처리: 제목 길이 조정
    let title = object.title || processedText.slice(0, 50); // 기본값: 입력 텍스트 앞 50자
    if (title.length < 2) {
      title = processedText.slice(0, 50) || '할 일';
    }
    if (title.length > 100) {
      title = title.slice(0, 100);
    }

    // 후처리: 필수 필드 기본값 설정
    const description = object.description || '';
    const priority = object.priority || 'medium';
    const category = object.category || [];

    // 날짜와 시간을 ISO 형식으로 결합
    const [hours, minutes] = dueTime.split(':');
    finalDueDate.setHours(parseInt(hours, 10), parseInt(minutes, 10), 0, 0);
    const dueDateISO = finalDueDate.toISOString();

    // 응답 데이터 구성
    const result = {
      title,
      description,
      due_date: dueDateISO,
      priority,
      category,
      completed: false,
    };

    return NextResponse.json(result);
  } catch (error) {
    console.error('AI 할 일 생성 오류:', error);

    // 에러 타입에 따라 다른 메시지 및 상태 코드 반환
    if (error instanceof Error) {
      // API 호출 한도 초과 (429)
      if (
        error.message.includes('quota') ||
        error.message.includes('limit') ||
        error.message.includes('429') ||
        error.message.includes('rate limit')
      ) {
        return NextResponse.json(
          {
            error: 'API 사용량 한도를 초과했습니다.',
            message: '잠시 후 다시 시도해주세요.',
          },
          { status: 429 }
        );
      }

      // API 키 오류 (500)
      if (
        error.message.includes('API key') ||
        error.message.includes('authentication') ||
        error.message.includes('401') ||
        error.message.includes('403')
      ) {
        return NextResponse.json(
          {
            error: 'AI 서비스 인증 오류',
            message: 'Google Generative AI API Key가 유효하지 않습니다.',
          },
          { status: 500 }
        );
      }

      // 네트워크 오류 (500)
      if (
        error.message.includes('network') ||
        error.message.includes('fetch') ||
        error.message.includes('timeout')
      ) {
        return NextResponse.json(
          {
            error: '네트워크 오류',
            message: 'AI 서비스에 연결할 수 없습니다. 네트워크 연결을 확인해주세요.',
          },
          { status: 500 }
        );
      }

      // 기타 AI 처리 실패 (500)
      return NextResponse.json(
        {
          error: 'AI 처리 실패',
          message: '할 일을 생성하는데 실패했습니다. 다시 시도해주세요.',
        },
        { status: 500 }
      );
    }

    // 알 수 없는 오류 (500)
    return NextResponse.json(
      {
        error: '알 수 없는 오류',
        message: '예기치 않은 오류가 발생했습니다. 잠시 후 다시 시도해주세요.',
      },
      { status: 500 }
    );
  }
}

