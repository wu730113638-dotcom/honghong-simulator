'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import type { GameState, ChatMessage, ChoiceOption } from '@/lib/game-types';
import { getMoodLabelColor, getPersonalities, getPartnerLabel } from '@/lib/game-data';
import { Badge } from '@/components/ui/badge';
import { ChevronLeft, Volume2, VolumeX, Loader2 } from 'lucide-react';

export default function GamePage() {
  const router = useRouter();
  const [gameState, setGameState] = useState<GameState | null>(null);
  const [isChoosing, setIsChoosing] = useState(false);
  const [ttsEnabled, setTtsEnabled] = useState(true);
  const [isPlayingTTS, setIsPlayingTTS] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // 加载游戏状态
  useEffect(() => {
    const saved = sessionStorage.getItem('honghong_game_state');
    if (saved) {
      try {
        const state = JSON.parse(saved) as GameState;
        setGameState(state);
      } catch {
        router.push('/');
      }
    } else {
      router.push('/');
    }
  }, [router]);

  // 自动滚动到底部
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [gameState?.messages]);

  // TTS 自动播放
  const playTTS = useCallback(async (text: string, personality: string, gender: string) => {
    if (!ttsEnabled || !personality) return;
    try {
      setIsPlayingTTS(true);
      const res = await fetch('/api/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, personality, gender }),
      });
      const data = await res.json();
      if (data.audioUri) {
        if (audioRef.current) {
          audioRef.current.pause();
        }
        const audio = new Audio(data.audioUri);
        audioRef.current = audio;
        audio.onended = () => setIsPlayingTTS(false);
        audio.onerror = () => setIsPlayingTTS(false);
        await audio.play();
      } else {
        setIsPlayingTTS(false);
      }
    } catch {
      setIsPlayingTTS(false);
    }
  }, [ttsEnabled]);

  // 新消息自动 TTS
  useEffect(() => {
    if (!gameState || gameState.messages.length === 0) return;
    const lastMsg = gameState.messages[gameState.messages.length - 1];
    if (lastMsg.role === 'partner' && ttsEnabled) {
      playTTS(lastMsg.content, gameState.personality, gameState.gender);
    }
  }, [gameState?.messages.length]); // eslint-disable-line react-hooks/exhaustive-deps

  // 选择选项
  const handleChoice = async (choice: ChoiceOption) => {
    if (!gameState || isChoosing) return;
    setIsChoosing(true);

    // 添加玩家消息
    const playerMessage: ChatMessage = {
      role: 'player',
      content: choice.text,
    };

    const updatedMessages = [...gameState.messages, playerMessage];
    setGameState({
      ...gameState,
      messages: updatedMessages,
      choices: [],
    });

    try {
      const res = await fetch('/api/game/choose', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          gameState: {
            ...gameState,
            messages: updatedMessages,
          },
          choiceId: choice.id,
          choiceText: choice.text,
        }),
      });
      const data = await res.json();

      if (data.error) {
        console.error('Choose error:', data.error);
        setIsChoosing(false);
        return;
      }

      // 添加对方回复
      const partnerMessage: ChatMessage = {
        role: 'partner',
        content: data.partnerReply,
        moodValue: data.moodValue,
        moodLabel: data.moodLabel,
      };

      const newRound = gameState.round + 1;
      const newGameState: GameState = {
        ...gameState,
        messages: [...updatedMessages, partnerMessage],
        moodValue: data.moodValue,
        moodLabel: data.moodLabel,
        round: newRound,
        isEnded: data.isEnded,
        endReason: data.endReason,
        choices: data.choices || [],
      };

      setGameState(newGameState);
      sessionStorage.setItem('honghong_game_state', JSON.stringify(newGameState));

      // 记录心情变化数据
      const moodHistory = JSON.parse(sessionStorage.getItem('honghong_mood_history') || '[]');
      moodHistory.push({
        round: newRound,
        choice: choice.text,
        moodDelta: data.moodDelta,
        moodValue: data.moodValue,
      });
      sessionStorage.setItem('honghong_mood_history', JSON.stringify(moodHistory));

      // 如果游戏结束，跳转到结果页
      if (data.isEnded) {
        setTimeout(() => {
          router.push('/result');
        }, 1500);
      }
    } catch (e) {
      console.error('Choose error:', e);
    } finally {
      setIsChoosing(false);
    }
  };

  if (!gameState) {
    return (
      <div className="min-h-screen bg-[#EDEDED] flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-[#07C160]" />
      </div>
    );
  }

  const personalities = getPersonalities(gameState.gender);
  const personalityConfig = personalities[gameState.personality];
  const moodPercent = Math.max(0, Math.min(100, gameState.moodValue));
  const isBoyfriend = gameState.gender === 'boyfriend';
  const partnerLabel = getPartnerLabel(gameState.gender);

  return (
    <div className="min-h-screen flex flex-col max-w-lg mx-auto bg-[#EDEDED]">
      {/* 微信风格顶部导航 */}
      <div className="sticky top-0 z-10 bg-[#EDEDED]">
        {/* 状态栏占位 */}
        <div className="h-[env(safe-area-inset-top)]" />
        <div className="flex items-center justify-between px-3 py-2.5 bg-[#EDEDED]">
          <button
            onClick={() => router.push('/')}
            className="flex items-center text-[#07C160] active:opacity-60 transition-opacity"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-1.5">
            <span className="text-base">{personalityConfig.emoji}</span>
            <span className="text-[15px] font-medium text-[#111111]">{personalityConfig.name}{partnerLabel}</span>
          </div>
          <button
            onClick={() => setTtsEnabled(!ttsEnabled)}
            className="p-1.5 active:opacity-60 transition-opacity"
            title={ttsEnabled ? '关闭语音' : '开启语音'}
          >
            {ttsEnabled ? (
              <Volume2 className="w-5 h-5 text-[#07C160]" />
            ) : (
              <VolumeX className="w-5 h-5 text-[#999999]" />
            )}
          </button>
        </div>

        {/* 心情值薄条 - 微信通知条风格 */}
        <div className="px-3 pb-2">
          <div className="bg-[#FFFFFF] rounded-lg px-3 py-2 shadow-sm">
            <div className="flex items-center justify-between mb-1.5">
              <div className="flex items-center gap-1.5">
                <span className="text-[11px] text-[#999999]">心情值</span>
                <Badge className={`text-[10px] px-1.5 py-0 h-4 ${getMoodLabelColor(gameState.moodLabel)}`}>
                  {gameState.moodLabel}
                </Badge>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-[11px] text-[#999999]">
                  {gameState.round}/{gameState.maxRounds}回合
                </span>
                {isPlayingTTS && (
                  <span className="text-[10px] text-[#07C160] flex items-center gap-0.5">
                    <Volume2 className="w-3 h-3 animate-pulse" />
                  </span>
                )}
                <span className="text-[11px] font-medium text-[#333333]">{moodPercent}%</span>
              </div>
            </div>
            <div className="relative h-1.5 bg-[#E8E8E8] rounded-full overflow-hidden">
              <div
                className="absolute inset-y-0 left-0 mood-gradient rounded-full transition-all duration-500 ease-out"
                style={{ width: `${moodPercent}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* 聊天区域 - 微信灰色背景 */}
      <div className="flex-1 overflow-y-auto px-2.5 py-3 space-y-3">
        {/* 场景提示 - 微信系统消息风格 */}
        <div className="flex justify-center">
          <div className="bg-[#CECECE]/60 text-[#888888] text-[11px] px-3 py-1 rounded-sm">
            {gameState.sceneTitle}
          </div>
        </div>

        {gameState.messages.map((msg, index) => (
          msg.role === 'partner' ? (
            /* 对方消息 - 左侧白色气泡 + 头像 */
            <div key={index} className="flex items-start gap-2 bubble-animate">
              {/* 左侧头像 */}
              <div className={`w-10 h-10 rounded-[4px] flex items-center justify-center text-white text-lg shrink-0 ${
                isBoyfriend ? 'bg-[#4A90D9]' : 'bg-[#07C160]'
              }`}>
                {personalityConfig.emoji}
              </div>
              {/* 气泡 */}
              <div className="relative max-w-[70%]">
                <div className="bg-white rounded-[4px] px-2.5 py-2 shadow-sm">
                  <p className="text-[15px] leading-[1.4] text-[#111111]">{msg.content}</p>
                </div>
                {/* 左侧小三角 */}
                <div className="absolute left-[-6px] top-[10px] w-0 h-0 border-t-[5px] border-t-transparent border-r-[6px] border-r-white border-b-[5px] border-b-transparent" />
                {/* 心情标签 */}
                {msg.moodLabel && index > 0 && (
                  <div className="mt-1">
                    <Badge className={`text-[9px] px-1 py-0 h-3.5 ${getMoodLabelColor(msg.moodLabel)}`}>
                      {msg.moodLabel}
                    </Badge>
                  </div>
                )}
              </div>
            </div>
          ) : (
            /* 玩家消息 - 右侧绿色气泡 + 头像 */
            <div key={index} className="flex items-start gap-2 justify-end bubble-animate">
              {/* 气泡 */}
              <div className="relative max-w-[70%]">
                <div className="bg-[#95EC69] rounded-[4px] px-2.5 py-2 shadow-sm">
                  <p className="text-[15px] leading-[1.4] text-[#111111]">{msg.content}</p>
                </div>
                {/* 右侧小三角 */}
                <div className="absolute right-[-6px] top-[10px] w-0 h-0 border-t-[5px] border-t-transparent border-l-[6px] border-l-[#95EC69] border-b-[5px] border-b-transparent" />
              </div>
              {/* 右侧头像 */}
              <div className={`w-10 h-10 rounded-[4px] flex items-center justify-center text-white text-sm shrink-0 ${
                isBoyfriend ? 'bg-[#F06292]' : 'bg-[#4A90D9]'
              }`}>
                我
              </div>
            </div>
          )
        ))}

        {/* 等待中动画 - 微信风格 */}
        {isChoosing && (
          <div className="flex items-start gap-2 bubble-animate">
            <div className={`w-10 h-10 rounded-[4px] flex items-center justify-center text-white text-lg shrink-0 ${
              isBoyfriend ? 'bg-[#4A90D9]' : 'bg-[#07C160]'
            }`}>
              {personalityConfig.emoji}
            </div>
            <div className="bg-white rounded-[4px] px-3 py-2.5 shadow-sm">
              <div className="flex gap-1 items-center">
                <span className="w-[5px] h-[5px] bg-[#999] rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                <span className="w-[5px] h-[5px] bg-[#999] rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                <span className="w-[5px] h-[5px] bg-[#999] rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
              </div>
            </div>
            <div className="absolute left-[-6px] top-[10px] w-0 h-0 border-t-[5px] border-t-transparent border-r-[6px] border-r-white border-b-[5px] border-b-transparent" />
          </div>
        )}

        {/* 游戏结束提示 - 微信系统消息风格 */}
        {gameState.isEnded && (
          <div className="flex justify-center bubble-animate">
            <div className="bg-[#CECECE]/60 text-[#888888] text-[11px] px-3 py-1 rounded-sm">
              {gameState.moodValue >= 90
                ? `哄人成功！${isBoyfriend ? '他' : '她'}原谅你了~`
                : gameState.moodValue <= 0
                ? `哄人失败...${isBoyfriend ? '他' : '她'}彻底不理你了`
                : '时间到！来看看结果吧'}
            </div>
          </div>
        )}

        <div ref={chatEndRef} />
      </div>

      {/* 底部选项区域 - 微信输入栏风格 */}
      {gameState.choices.length > 0 && !gameState.isEnded && !isChoosing && (
        <div className="sticky bottom-0 bg-[#F7F7F7] border-t border-[#D9D9D9]">
          {/* 选项快捷按钮 */}
          <div className="px-3 py-2 space-y-1.5">
            {gameState.choices.map((choice) => (
              <button
                key={choice.id}
                onClick={() => handleChoice(choice)}
                className="w-full text-left px-3 py-2.5 rounded-[4px] bg-white border border-[#D9D9D9] active:bg-[#ECECEC] transition-colors text-[14px] text-[#111111] hover:border-[#07C160] hover:text-[#07C160]"
              >
                {choice.text}
              </button>
            ))}
          </div>
          {/* 微信底部输入栏占位 */}
          <div className="flex items-center gap-2 px-3 py-2 border-t border-[#D9D9D9]">
            <div className="flex-1 h-8 bg-white rounded-[4px] border border-[#D9D9D9] flex items-center px-3">
              <span className="text-[13px] text-[#999999]">选择回应...</span>
            </div>
            <div className="w-8 h-8 flex items-center justify-center">
              <svg className="w-6 h-6 text-[#666666]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <circle cx="12" cy="12" r="10" />
                <path d="M8 12h8M12 8v8" />
              </svg>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
