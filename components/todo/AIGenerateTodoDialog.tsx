/**
 * AI 할 일 생성 Dialog 컴포넌트
 * 자연어 입력을 받아 AI로 구조화된 할 일 생성
 */

'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Sparkles, Loader2 } from 'lucide-react';
import { generateTodoFromText } from '@/lib/api/ai-todo';
import { TodoFormData } from '@/components/todo/TodoForm';
import { useToast } from '@/hooks/use-toast';

type AIGenerateTodoDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: (data: TodoFormData) => void;
};

/**
 * AI 할 일 생성 Dialog 컴포넌트
 */
export const AIGenerateTodoDialog = ({
  open,
  onOpenChange,
  onSuccess,
}: AIGenerateTodoDialogProps) => {
  const [inputText, setInputText] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const { toast } = useToast();

  // AI 생성 실행
  const handleGenerate = async () => {
    if (!inputText.trim()) {
      toast({
        variant: 'destructive',
        title: '입력 필요',
        description: '할 일을 자연어로 입력해주세요.',
      });
      return;
    }

    try {
      setIsGenerating(true);

      const result = await generateTodoFromText(inputText.trim());

      // 성공 시 부모 컴포넌트에 데이터 전달
      onSuccess(result);
      
      // Dialog 닫기 및 입력 초기화
      setInputText('');
      onOpenChange(false);

      toast({
        title: '생성 완료',
        description: 'AI가 할 일을 생성했습니다. 확인 후 저장해주세요.',
      });
    } catch (error) {
      console.error('AI 생성 오류:', error);
      toast({
        variant: 'destructive',
        title: '생성 실패',
        description: error instanceof Error ? error.message : '할 일 생성에 실패했습니다.',
      });
    } finally {
      setIsGenerating(false);
    }
  };

  // Dialog 닫기
  const handleClose = () => {
    if (!isGenerating) {
      setInputText('');
      onOpenChange(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-primary" />
            AI로 할 일 생성
          </DialogTitle>
          <DialogDescription>
            자연어로 할 일을 입력하면 AI가 제목, 날짜, 우선순위 등을 자동으로 추출합니다.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="ai-input">할 일 입력</Label>
            <Textarea
              id="ai-input"
              placeholder="예: 내일 오후 3시까지 중요한 팀 회의 준비하기"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              disabled={isGenerating}
              rows={4}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
                  e.preventDefault();
                  handleGenerate();
                }
              }}
            />
            <p className="text-xs text-muted-foreground">
              예시: &quot;내일 오후 3시까지 중요한 팀 회의 준비하기&quot;
            </p>
          </div>
        </div>

        <DialogFooter>
          <Button
            variant="outline"
            onClick={handleClose}
            disabled={isGenerating}
          >
            취소
          </Button>
          <Button onClick={handleGenerate} disabled={isGenerating || !inputText.trim()}>
            {isGenerating ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                생성 중...
              </>
            ) : (
              <>
                <Sparkles className="mr-2 h-4 w-4" />
                생성하기
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

