'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import type { GameState, ReviewResponse, ScoreLevel } from '@/lib/game-types';
import { getPersonalities, getMoodLabelColor, getPartnerLabel } from '@/lib/game-data';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { ArrowLeft, RotateCcw, Home, Loader2 } from 'lucide-react';

const SCORE_EMOJI: Record<ScoreLevel, string> = {
  '钢铁直男': '🪨',
  '哄人新手': '🌱',
  '情感学徒': '📖',
  '恋爱达人': '💫',
  '哄人大师': '👑',
};

const SCORE_COLOR: Record<ScoreLevel, string> = {
  '钢铁直男': 'bg-gray-400 text-white',
  '哄人新手': 'bg-red-400 text-white',
  '情感学徒': 'bg-orange-400 text-white',
  '恋爱达人': 'bg-pink-400 text-white',
  '哄人大师': 'bg-yellow-400 text-yellow-900',
};

export default function ResultPage() {
  const router = useRouter();
  const [gameState, setGameState] = useState<GameState | null>(null);
  const [review, setReview] = useState<ReviewResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const saved = sessionStorage.getItem('honghong_game_state');
    if (saved) {
      try {
        const state = JSON.parse(saved) as GameState;
        setGameState(state);
        fetchReview(state);
      } catch {
        router.push('/');
      }
    } else {
      router.push('/');
    }
  }, [router]);

  const fetchReview = async (state: GameState) => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/game/review', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ gameState: state }),
      });
      const data = await res.json();
      setReview(data);

      // 自动提交成绩到排行榜
      submitToLeaderboard(state);
    } catch (e) {
      console.error('Review error:', e);
    } finally {
      setIsLoading(false);
    }
  };

  const submitToLeaderboard = async (state: GameState) => {
    try {
      await fetch('/api/leaderboard/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          score: state.moodValue,
          personality: state.personality,
          gender: state.gender,
          sceneTitle: state.sceneTitle,
        }),
      });
    } catch {
      // 提交排行榜失败不影响页面展示，静默处理
    }
  };

  const handleRestart = () => {
    sessionStorage.removeItem('honghong_game_state');
    sessionStorage.removeItem('honghong_mood_history');
    router.push('/');
  };

  if (!gameState) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  const isBoyfriend = gameState.gender === 'boyfriend';
  const personalities = getPersonalities(gameState.gender);
  const personalityConfig = personalities[gameState.personality];
  const partnerLabel = getPartnerLabel(gameState.gender);
  const pronoun = isBoyfriend ? '他' : '她';

  return (
    <div className="min-h-screen bg-background flex flex-col items-center px-4 py-8">
      <div className="w-full max-w-md space-y-6">
        {/* 返回按钮 */}
        <button
          onClick={() => router.push('/')}
          className="flex items-center gap-1 text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span className="text-sm">返回首页</span>
        </button>

        {/* 结果大卡片 */}
        <Card className={`border-2 shadow-lg overflow-hidden ${
          isBoyfriend ? 'border-blue-300' : 'border-primary/30'
        }`}>
          {/* 头部 */}
          <div className={`bg-gradient-to-r p-6 text-center ${
            isBoyfriend
              ? 'from-blue-100 to-indigo-100'
              : 'from-primary/20 to-peach/20'
          }`}>
            <div className="text-5xl mb-3">
              {gameState.moodValue >= 60 ? '🎉' : '😢'}
            </div>
            <h2 className="text-2xl font-bold mb-1">
              {gameState.moodValue >= 60 ? `哄${partnerLabel}成功` : `哄${partnerLabel}失败`}
            </h2>
            <p className="text-sm text-muted-foreground">
              {gameState.sceneTitle}
            </p>
          </div>

          <CardContent className="p-6 space-y-4">
            {/* 评分等级 */}
            {isLoading ? (
              <div className="flex items-center justify-center py-4">
                <Loader2 className="w-6 h-6 animate-spin text-primary" />
                <span className="ml-2 text-sm text-muted-foreground">AI 正在点评...</span>
              </div>
            ) : review ? (
              <>
                {/* 评分 */}
                <div className="text-center">
                  <div className="text-4xl mb-2">{SCORE_EMOJI[review.scoreLevel]}</div>
                  <Badge className={`text-base px-4 py-1 ${SCORE_COLOR[review.scoreLevel]}`}>
                    {review.scoreLevel}
                  </Badge>
                </div>

                {/* 心情值 */}
                <div className="bg-secondary/50 rounded-xl p-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-muted-foreground">{partnerLabel}的心情值</span>
                    <Badge className={`text-xs ${getMoodLabelColor(review.finalLabel)}`}>
                      {review.finalLabel}
                    </Badge>
                  </div>
                  <div className="relative h-4 bg-secondary rounded-full overflow-hidden">
                    <div
                      className="absolute inset-0 mood-gradient rounded-full transition-all duration-1000"
                      style={{ width: `${review.finalMood}%` }}
                    />
                  </div>
                  <div className="text-right mt-1">
                    <span className="text-lg font-bold">{review.finalMood}</span>
                    <span className="text-xs text-muted-foreground">/100</span>
                  </div>
                </div>

                {/* AI 点评 */}
                <div className={`border rounded-xl p-4 ${
                  isBoyfriend
                    ? 'bg-blue-50 border-blue-200'
                    : 'bg-primary/5 border-primary/20'
                }`}>
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-lg">💬</span>
                    <span className="text-sm font-medium">AI 点评</span>
                  </div>
                  <p className="text-sm leading-relaxed text-foreground/90">
                    {review.review}
                  </p>
                </div>

                {/* 对话回顾 */}
                <div>
                  <h3 className="text-sm font-medium mb-2 flex items-center gap-1">
                    📋 对话回顾
                  </h3>
                  <div className="space-y-2 max-h-60 overflow-y-auto">
                    {gameState.messages.map((msg, i) => (
                      <div
                        key={i}
                        className={`flex ${msg.role === 'player' ? 'justify-end' : 'justify-start'}`}
                      >
                        <div
                          className={`max-w-[80%] rounded-xl px-3 py-2 text-xs ${
                            msg.role === 'player'
                              ? 'bg-white border border-border'
                              : isBoyfriend ? 'bg-blue-50' : 'bg-primary/10'
                          }`}
                        >
                          <span className="text-muted-foreground">
                            {msg.role === 'player' ? '你' : personalityConfig.emoji}
                          </span>
                          {' '}
                          {msg.content}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            ) : (
              <div className="text-center text-sm text-muted-foreground py-4">
                点评生成失败，请重试
              </div>
            )}
          </CardContent>
        </Card>

        {/* 操作按钮 */}
        <div className="flex gap-3">
          <Button
            onClick={handleRestart}
            variant="outline"
            className={`flex-1 rounded-xl ${
              isBoyfriend
                ? 'border-blue-400 text-blue-500 hover:bg-blue-50'
                : 'border-primary/50 text-primary hover:bg-primary/10'
            }`}
          >
            <Home className="w-4 h-4 mr-2" />
            返回首页
          </Button>
          <Button
            onClick={handleRestart}
            className={`flex-1 rounded-xl text-white ${
              isBoyfriend
                ? 'bg-blue-500 hover:bg-blue-600'
                : 'bg-primary hover:bg-primary/90'
            }`}
          >
            <RotateCcw className="w-4 h-4 mr-2" />
            再来一局
          </Button>
        </div>
      </div>
    </div>
  );
}
