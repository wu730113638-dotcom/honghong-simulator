'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { getPersonalities, getPresetScenes } from '@/lib/game-data';
import type { PersonalityType, GameScene, Gender } from '@/lib/game-types';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Sparkles, RefreshCw, Heart, ArrowRight, Loader2, BookOpen, LogOut, User, Trophy } from 'lucide-react';
import Link from 'next/link';

export default function HomePage() {
  const router = useRouter();
  const [gender, setGender] = useState<Gender>('girlfriend');
  const [selectedScene, setSelectedScene] = useState<string | null>(null);
  const [selectedPersonality, setSelectedPersonality] = useState<PersonalityType | null>(null);
  const [randomScene, setRandomScene] = useState<GameScene | null>(null);
  const [isLoadingRandom, setIsLoadingRandom] = useState(false);
  const [isStarting, setIsStarting] = useState(false);
  const [currentUser, setCurrentUser] = useState<{ id: number; username: string } | null>(null);

  useEffect(() => {
    fetch('/api/auth/me')
      .then(res => res.json())
      .then((data: { user?: { id: number; username: string } | null }) => {
        if (data.user) setCurrentUser(data.user);
      })
      .catch(() => {});
  }, []);

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    setCurrentUser(null);
  };

  const personalities = getPersonalities(gender);
  const presetScenes = getPresetScenes(gender);

  const handleGenderChange = (newGender: Gender) => {
    setGender(newGender);
    setSelectedScene(null);
    setSelectedPersonality(null);
    setRandomScene(null);
  };

  const handleRandomScene = async () => {
    setIsLoadingRandom(true);
    try {
      const res = await fetch('/api/game/scene', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ personality: selectedPersonality || 'tsundere', gender }),
      });
      const data = await res.json();
      if (data.scene) {
        setRandomScene(data.scene);
        setSelectedScene('scene-random');
      }
    } catch (e) {
      console.error('Generate random scene error:', e);
      const scenes = getPresetScenes(gender);
      const idx = Math.floor(Math.random() * scenes.length);
      setRandomScene({ ...scenes[idx], id: 'scene-random', isPreset: false });
      setSelectedScene('scene-random');
    } finally {
      setIsLoadingRandom(false);
    }
  };

  const handleStart = async () => {
    if (!selectedScene || !selectedPersonality) return;
    setIsStarting(true);
    try {
      const sceneId = selectedScene === 'scene-random' ? presetScenes[0].id : selectedScene;
      const res = await fetch('/api/game/start', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sceneId, personality: selectedPersonality, gender }),
      });
      const data = await res.json();
      if (data.gameState) {
        const state = data.gameState;
        // If random scene, override the title and description
        if (selectedScene === 'scene-random' && randomScene) {
          state.sceneTitle = randomScene.title;
          state.sceneId = 'scene-random';
        }
        sessionStorage.setItem('honghong_game_state', JSON.stringify(state));
        router.push('/game');
      }
    } catch (e) {
      console.error('Start game error:', e);
    } finally {
      setIsStarting(false);
    }
  };

  const canStart = selectedScene && selectedPersonality;

  return (
    <div className="min-h-screen bg-background flex flex-col items-center px-4 py-8">
      {/* User Auth Bar */}
      <div className="w-full max-w-md flex justify-end items-center mb-2">
        {currentUser ? (
          <div className="flex items-center gap-2">
            <span className="text-sm flex items-center gap-1" style={{ color: 'oklch(0.55 0.02 60)' }}>
              <User className="w-3.5 h-3.5" />
              {currentUser.username}
            </span>
            <button
              onClick={handleLogout}
              className="text-xs px-2 py-1 rounded-lg hover:bg-gray-100 transition-colors flex items-center gap-1"
              style={{ color: 'oklch(0.55 0.02 60)' }}
            >
              <LogOut className="w-3 h-3" />
              退出
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-2">
            <Link
              href="/login"
              className="text-sm px-3 py-1 rounded-lg hover:bg-pink-50 transition-colors"
              style={{ color: 'oklch(0.75 0.15 350)' }}
            >
              登录
            </Link>
            <Link
              href="/register"
              className="text-sm px-3 py-1 rounded-lg text-white"
              style={{ background: 'oklch(0.75 0.15 350)' }}
            >
              注册
            </Link>
          </div>
        )}
      </div>

      {/* Header */}
      <div className="text-center mb-8 max-w-md">
        <div className="text-5xl mb-4">💕</div>
        <h1 className="text-3xl font-bold text-purple-500 mb-2">哄哄模拟器</h1>
        <p className="text-muted-foreground text-sm">
          选择场景和角色性格，来一场甜蜜又刺激的哄人挑战吧！
        </p>
      </div>

      <div className="w-full max-w-md space-y-6">
        {/* 性别选择 */}
        <section>
          <h2 className="text-lg font-semibold mb-3 flex items-center gap-2">
            💁 选择对象
          </h2>
          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={() => handleGenderChange('girlfriend')}
              className={`flex items-center justify-center gap-2 p-4 rounded-xl border-2 transition-all text-base font-medium ${
                gender === 'girlfriend'
                  ? 'border-pink-400 bg-pink-50 shadow-md text-pink-600'
                  : 'border-border bg-card hover:border-pink-200 hover:bg-pink-50/50 text-foreground'
              }`}
            >
              <span className="text-2xl">👧</span>
              哄女友
            </button>
            <button
              onClick={() => handleGenderChange('boyfriend')}
              className={`flex items-center justify-center gap-2 p-4 rounded-xl border-2 transition-all text-base font-medium ${
                gender === 'boyfriend'
                  ? 'border-blue-400 bg-blue-50 shadow-md text-blue-600'
                  : 'border-border bg-card hover:border-blue-200 hover:bg-blue-50/50 text-foreground'
              }`}
            >
              <span className="text-2xl">👦</span>
              哄男友
            </button>
          </div>
        </section>

        {/* 场景选择 */}
        <section>
          <h2 className="text-lg font-semibold mb-3 flex items-center justify-between">
            <span className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-primary" />
              选择场景
            </span>
            <div className="flex items-center gap-2">
              <Link
                href="/leaderboard"
                className="flex items-center gap-1.5 text-sm font-medium text-yellow-600 hover:text-yellow-700 transition-colors bg-yellow-50 px-3 py-1.5 rounded-full border border-yellow-200"
              >
                <Trophy className="w-4 h-4" />
                排行榜
              </Link>
              <Link
                href="/guide"
                className="flex items-center gap-1.5 text-sm font-medium text-peach hover:text-orange-500 transition-colors bg-orange-50 px-3 py-1.5 rounded-full border border-orange-200"
              >
                <BookOpen className="w-4 h-4" />
                恋爱攻略
              </Link>
            </div>
          </h2>
          <div className="grid grid-cols-2 gap-2 mb-3">
            {presetScenes.map((scene) => (
              <button
                key={scene.id}
                onClick={() => {
                  setSelectedScene(scene.id);
                  setRandomScene(null);
                }}
                className={`text-left p-3 rounded-xl border-2 transition-all ${
                  selectedScene === scene.id
                    ? 'border-primary bg-primary/10 shadow-md'
                    : 'border-border bg-card hover:border-primary/50 hover:bg-primary/5'
                }`}
              >
                <div className="font-medium text-sm">{scene.title}</div>
                <div className="text-xs text-muted-foreground mt-1 line-clamp-2">
                  {scene.description}
                </div>
              </button>
            ))}
          </div>

          {/* 随机生成按钮 */}
          {randomScene ? (
            <button
              onClick={() => setSelectedScene('scene-random')}
              className={`w-full text-left p-3 rounded-xl border-2 transition-all mb-2 ${
                selectedScene === 'scene-random'
                  ? 'border-primary bg-primary/10 shadow-md'
                  : 'border-border bg-card hover:border-primary/50'
              }`}
            >
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-peach" />
                <span className="font-medium text-sm">{randomScene.title}</span>
                <Badge variant="secondary" className="text-xs">随机</Badge>
              </div>
              <div className="text-xs text-muted-foreground mt-1">
                {randomScene.description}
              </div>
            </button>
          ) : null}
          <Button
            variant="outline"
            onClick={handleRandomScene}
            disabled={isLoadingRandom}
            className="w-full border-dashed border-primary/50 text-primary hover:bg-primary/10"
          >
            {isLoadingRandom ? (
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            ) : (
              <RefreshCw className="w-4 h-4 mr-2" />
            )}
            {isLoadingRandom ? '生成中...' : '随机生成新场景'}
          </Button>
        </section>

        {/* 角色性格选择 */}
        <section>
          <h2 className="text-lg font-semibold mb-3 flex items-center gap-2">
            <Heart className="w-5 h-5 text-primary" />
            选择性格
          </h2>
          <div className="grid grid-cols-2 gap-2">
            {Object.values(personalities).map((p) => (
              <button
                key={p.id}
                onClick={() => setSelectedPersonality(p.id)}
                className={`text-left p-3 rounded-xl border-2 transition-all ${
                  selectedPersonality === p.id
                    ? 'border-primary bg-primary/10 shadow-md'
                    : 'border-border bg-card hover:border-primary/50 hover:bg-primary/5'
                }`}
              >
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-xl">{p.emoji}</span>
                  <span className="font-medium text-sm">{p.name}</span>
                </div>
                <div className="text-xs text-muted-foreground line-clamp-2">
                  {p.description}
                </div>
              </button>
            ))}
          </div>
        </section>

        {/* 开始按钮 */}
        <Button
          onClick={handleStart}
          disabled={!canStart || isStarting}
          className={`w-full h-12 text-lg font-semibold rounded-xl shadow-lg text-white ${
            gender === 'boyfriend'
              ? 'bg-blue-500 hover:bg-blue-600'
              : 'bg-primary hover:bg-primary/90'
          }`}
          size="lg"
        >
          {isStarting ? (
            <>
              <Loader2 className="w-5 h-5 mr-2 animate-spin" />
              准备中...
            </>
          ) : (
            <>
              开始哄{gender === 'boyfriend' ? '男友' : '女友'}
              <ArrowRight className="w-5 h-5 ml-2" />
            </>
          )}
        </Button>
      </div>

      {/* Footer */}
      <div className="mt-8 text-center text-xs text-muted-foreground">
        <p>本游戏仅供娱乐，祝你哄人成功 💗</p>
      </div>
    </div>
  );
}
