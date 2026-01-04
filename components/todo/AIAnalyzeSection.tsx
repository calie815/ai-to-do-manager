/**
 * AI 할 일 분석 컴포넌트
 * 할 일 목록 분석 및 요약 표시
 */

'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import {
  BarChart3,
  Loader2,
  AlertCircle,
  Lightbulb,
  CheckCircle2,
  Target,
  TrendingUp,
  RefreshCw,
  Calendar,
  Clock,
  Zap,
} from 'lucide-react';
import { analyzeTodos, AnalyzeTodosResponse } from '@/lib/api/ai-analyze';
import { useToast } from '@/hooks/use-toast';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Separator } from '@/components/ui/separator';

/**
 * 완료율 추출 함수 (summary 텍스트에서 숫자 추출)
 */
const extractCompletionRate = (summary: string): number | null => {
  const match = summary.match(/(\d+(?:\.\d+)?)%/);
  return match ? parseFloat(match[1]) : null;
};

/**
 * AI 할 일 분석 컴포넌트
 */
export const AIAnalyzeSection = () => {
  const [todayAnalysis, setTodayAnalysis] = useState<AnalyzeTodosResponse | null>(null);
  const [weekAnalysis, setWeekAnalysis] = useState<AnalyzeTodosResponse | null>(null);
  const [isAnalyzingToday, setIsAnalyzingToday] = useState(false);
  const [isAnalyzingWeek, setIsAnalyzingWeek] = useState(false);
  const [todayError, setTodayError] = useState<string | null>(null);
  const [weekError, setWeekError] = useState<string | null>(null);
  const { toast } = useToast();

  // 오늘의 요약 분석
  const handleAnalyzeToday = async () => {
    try {
      setIsAnalyzingToday(true);
      setTodayError(null);
      const result = await analyzeTodos('today');
      setTodayAnalysis(result);
      toast({
        title: '분석 완료',
        description: '오늘의 할 일을 분석했습니다.',
      });
    } catch (error) {
      console.error('분석 오류:', error);
      const errorMessage = error instanceof Error ? error.message : '할 일 분석에 실패했습니다.';
      setTodayError(errorMessage);
      toast({
        variant: 'destructive',
        title: '분석 실패',
        description: errorMessage,
      });
    } finally {
      setIsAnalyzingToday(false);
    }
  };

  // 이번 주 요약 분석
  const handleAnalyzeWeek = async () => {
    try {
      setIsAnalyzingWeek(true);
      setWeekError(null);
      const result = await analyzeTodos('week');
      setWeekAnalysis(result);
      toast({
        title: '분석 완료',
        description: '이번 주 할 일을 분석했습니다.',
      });
    } catch (error) {
      console.error('분석 오류:', error);
      const errorMessage = error instanceof Error ? error.message : '할 일 분석에 실패했습니다.';
      setWeekError(errorMessage);
      toast({
        variant: 'destructive',
        title: '분석 실패',
        description: errorMessage,
      });
    } finally {
      setIsAnalyzingWeek(false);
    }
  };

  // 오늘의 요약 결과 UI
  const TodayAnalysisResult = ({ analysis }: { analysis: AnalyzeTodosResponse }) => {
    const completionRate = extractCompletionRate(analysis.summary);

    return (
      <div className="space-y-4 mt-4">
        {/* 완료율 표시 */}
        {completionRate !== null && (
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Target className="h-5 w-5 text-primary" />
                오늘의 진행률
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-end gap-4">
                <div className="flex-1">
                  <div className="text-4xl font-bold text-primary mb-2">{completionRate}%</div>
                  <Progress value={completionRate} className="h-3" />
                </div>
              </div>
              <p className="text-sm text-muted-foreground">{analysis.summary}</p>
            </CardContent>
          </Card>
        )}

        {completionRate === null && (
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <CheckCircle2 className="h-5 w-5 text-primary" />
                요약
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">{analysis.summary}</p>
            </CardContent>
          </Card>
        )}

        {/* 긴급 작업 - 집중해야 할 작업 강조 */}
        {analysis.urgentTasks.length > 0 && (
          <Card className="border-2 border-destructive/20 bg-destructive/5">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <AlertCircle className="h-5 w-5 text-destructive" />
                <span>🔥 집중해야 할 작업</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {analysis.urgentTasks.map((task, index) => (
                  <div
                    key={index}
                    className="flex items-start gap-3 p-3 rounded-lg bg-background border border-destructive/20"
                  >
                    <Badge variant="destructive" className="mt-0.5 shrink-0">
                      긴급
                    </Badge>
                    <span className="text-sm font-medium flex-1">{task}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* 인사이트 */}
        {analysis.insights.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <BarChart3 className="h-5 w-5 text-primary" />
                💡 인사이트
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {analysis.insights.map((insight, index) => (
                  <div key={index} className="flex items-start gap-3 p-3 rounded-lg bg-muted/50">
                    <div className="mt-0.5 shrink-0">
                      {index % 3 === 0 ? '💡' : index % 3 === 1 ? '⚠️' : '🎯'}
                    </div>
                    <p className="text-sm flex-1">{insight}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* 추천 사항 */}
        {analysis.recommendations.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Lightbulb className="h-5 w-5 text-yellow-500" />
                ✨ 추천 사항
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {analysis.recommendations.map((recommendation, index) => (
                  <div
                    key={index}
                    className="flex items-start gap-3 p-3 rounded-lg border border-primary/20 bg-primary/5"
                  >
                    <div className="mt-0.5 shrink-0 text-yellow-500">✨</div>
                    <p className="text-sm flex-1 font-medium">{recommendation}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    );
  };

  // 이번 주 요약 결과 UI
  const WeekAnalysisResult = ({ analysis }: { analysis: AnalyzeTodosResponse }) => {
    const completionRate = extractCompletionRate(analysis.summary);

    return (
      <div className="space-y-4 mt-4">
        {/* 주간 완료율 및 요약 */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-primary" />
              주간 요약
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {completionRate !== null && (
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">이번 주 완료율</span>
                  <span className="text-2xl font-bold text-primary">{completionRate}%</span>
                </div>
                <Progress value={completionRate} className="h-3" />
              </div>
            )}
            <Separator />
            <p className="text-sm text-muted-foreground">{analysis.summary}</p>
          </CardContent>
        </Card>

        {/* 긴급 작업 */}
        {analysis.urgentTasks.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <AlertCircle className="h-5 w-5 text-destructive" />
                ⚠️ 긴급 작업
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {analysis.urgentTasks.map((task, index) => (
                  <div key={index} className="flex items-center gap-2 p-2 rounded-lg bg-muted/50">
                    <Badge variant="destructive" className="shrink-0">
                      {index + 1}
                    </Badge>
                    <span className="text-sm flex-1">{task}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* 인사이트 - 요일별 생산성 패턴 포함 */}
        {analysis.insights.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <BarChart3 className="h-5 w-5 text-primary" />
                📊 주간 인사이트
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {analysis.insights.map((insight, index) => (
                  <div key={index} className="flex items-start gap-3 p-3 rounded-lg bg-muted/50">
                    <div className="mt-0.5 shrink-0">
                      {index === 0 ? '📈' : index === 1 ? '📅' : '🎯'}
                    </div>
                    <p className="text-sm flex-1">{insight}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* 다음 주 계획 제안 */}
        {analysis.recommendations.length > 0 && (
          <Card className="border-2 border-primary/20 bg-primary/5">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Calendar className="h-5 w-5 text-primary" />
                🎯 다음 주 계획 제안
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {analysis.recommendations.map((recommendation, index) => (
                  <div
                    key={index}
                    className="flex items-start gap-3 p-3 rounded-lg bg-background border border-primary/20"
                  >
                    <div className="mt-0.5 shrink-0 text-primary">
                      {index === 0 ? '🎯' : index === 1 ? '⚡' : '📝'}
                    </div>
                    <p className="text-sm flex-1 font-medium">{recommendation}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    );
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <BarChart3 className="h-5 w-5 text-primary" />
          AI 요약 및 분석
        </CardTitle>
        <CardDescription>할 일 목록을 분석하여 인사이트와 추천 사항을 제공합니다</CardDescription>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="today" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="today">오늘의 요약</TabsTrigger>
            <TabsTrigger value="week">이번 주 요약</TabsTrigger>
          </TabsList>

          {/* 오늘의 요약 */}
          <TabsContent value="today" className="space-y-4 mt-4">
            <Button
              onClick={handleAnalyzeToday}
              disabled={isAnalyzingToday}
              className="w-full"
              size="lg"
            >
              {isAnalyzingToday ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  분석 중...
                </>
              ) : (
                <>
                  <Zap className="mr-2 h-4 w-4" />
                  AI 요약 보기
                </>
              )}
            </Button>

            {isAnalyzingToday && (
              <div className="flex flex-col items-center justify-center py-12 space-y-4">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
                <p className="text-sm text-muted-foreground">할 일을 분석하고 있습니다...</p>
              </div>
            )}

            {todayError && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertTitle>분석 실패</AlertTitle>
                <AlertDescription className="space-y-2">
                  <p>{todayError}</p>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleAnalyzeToday}
                    className="mt-2"
                  >
                    <RefreshCw className="mr-2 h-3 w-3" />
                    재시도
                  </Button>
                </AlertDescription>
              </Alert>
            )}

            {!isAnalyzingToday && !todayError && todayAnalysis && (
              <TodayAnalysisResult analysis={todayAnalysis} />
            )}

            {!isAnalyzingToday && !todayError && !todayAnalysis && (
              <Alert>
                <AlertCircle className="h-4 w-4" />
                <AlertTitle>분석 대기</AlertTitle>
                <AlertDescription>
                  "AI 요약 보기" 버튼을 클릭하여 오늘의 할 일을 분석하세요.
                </AlertDescription>
              </Alert>
            )}
          </TabsContent>

          {/* 이번 주 요약 */}
          <TabsContent value="week" className="space-y-4 mt-4">
            <Button
              onClick={handleAnalyzeWeek}
              disabled={isAnalyzingWeek}
              className="w-full"
              size="lg"
            >
              {isAnalyzingWeek ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  분석 중...
                </>
              ) : (
                <>
                  <BarChart3 className="mr-2 h-4 w-4" />
                  AI 요약 보기
                </>
              )}
            </Button>

            {isAnalyzingWeek && (
              <div className="flex flex-col items-center justify-center py-12 space-y-4">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
                <p className="text-sm text-muted-foreground">이번 주 할 일을 분석하고 있습니다...</p>
              </div>
            )}

            {weekError && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertTitle>분석 실패</AlertTitle>
                <AlertDescription className="space-y-2">
                  <p>{weekError}</p>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleAnalyzeWeek}
                    className="mt-2"
                  >
                    <RefreshCw className="mr-2 h-3 w-3" />
                    재시도
                  </Button>
                </AlertDescription>
              </Alert>
            )}

            {!isAnalyzingWeek && !weekError && weekAnalysis && (
              <WeekAnalysisResult analysis={weekAnalysis} />
            )}

            {!isAnalyzingWeek && !weekError && !weekAnalysis && (
              <Alert>
                <AlertCircle className="h-4 w-4" />
                <AlertTitle>분석 대기</AlertTitle>
                <AlertDescription>
                  "AI 요약 보기" 버튼을 클릭하여 이번 주 할 일을 분석하세요.
                </AlertDescription>
              </Alert>
            )}
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
};
