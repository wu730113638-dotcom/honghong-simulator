'use client';

import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

interface LeaderboardEntry {
  id: number;
  user_id: number;
  username: string;
  score: number;
  personality: string;
  gender: string;
  scene_title: string;
  created_at: string;
}

interface UserInfo {
  id: number;
  username: string;
}

const PERSONALITY_LABELS: Record<string, string> = {
  tsundere: '傲娇型',
  cold: '冷淡型',
  dramatic: '作妖型',
  rational: '理性型',
};

const GENDER_LABELS: Record<string, string> = {
  girlfriend: '哄女友',
  boyfriend: '哄男友',
};

const RANK_STYLES: Record<number, { bg: string; text: string; emoji: string }> = {
  1: { bg: 'bg-gradient-to-r from-yellow-400 to-amber-500', text: 'text-white', emoji: '👑' },
  2: { bg: 'bg-gradient-to-r from-gray-300 to-gray-400', text: 'text-white', emoji: '🥈' },
  3: { bg: 'bg-gradient-to-r from-amber-600 to-amber-700', text: 'text-white', emoji: '🥉' },
};

export default function LeaderboardPage() {
  const router = useRouter();
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentUser, setCurrentUser] = useState<UserInfo | null>(null);

  const fetchLeaderboard = useCallback(async () => {
    try {
      const res = await fetch('/api/leaderboard');
      const data = await res.json();
      if (data.leaderboard) {
        setEntries(data.leaderboard);
      }
    } catch (err) {
      console.error('获取排行榜失败:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchCurrentUser = useCallback(async () => {
    try {
      const res = await fetch('/api/auth/me');
      const data = await res.json();
      if (data.user) {
        setCurrentUser(data.user);
      }
    } catch {
      // 未登录，忽略
    }
  }, []);

  useEffect(() => {
    fetchLeaderboard();
    fetchCurrentUser();
  }, [fetchLeaderboard, fetchCurrentUser]);

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return `${date.getMonth() + 1}/${date.getDate()} ${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')}`;
  };

  const getScoreColor = (score: number) => {
    if (score >= 90) return 'text-green-500';
    if (score >= 70) return 'text-emerald-500';
    if (score >= 50) return 'text-yellow-500';
    if (score >= 30) return 'text-orange-500';
    return 'text-red-500';
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-rose-50 via-pink-50 to-white">
      {/* 顶部导航 */}
      <div className="sticky top-0 z-10 bg-white/80 backdrop-blur-sm border-b border-pink-100">
        <div className="max-w-lg mx-auto px-4 py-3 flex items-center justify-between">
          <button
            onClick={() => router.push('/')}
            className="flex items-center gap-1 text-gray-500 hover:text-gray-700 transition-colors"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            <span className="text-sm">返回</span>
          </button>
          <h1 className="text-lg font-bold text-gray-800">🏆 排行榜</h1>
          <div className="w-16" />
        </div>
      </div>

      <div className="max-w-lg mx-auto px-4 py-6">
        {/* 顶部前三名展示 */}
        {entries.length >= 3 && (
          <div className="flex items-end justify-center gap-3 mb-8 pt-4">
            {/* 第二名 */}
            <div className="flex flex-col items-center">
              <div className="w-14 h-14 rounded-full bg-gradient-to-br from-gray-300 to-gray-400 flex items-center justify-center text-white text-xl font-bold shadow-md">
                {entries[1].username.charAt(0).toUpperCase()}
              </div>
              <span className="text-xs font-medium text-gray-600 mt-1 max-w-[64px] truncate">{entries[1].username}</span>
              <div className="mt-1 bg-gradient-to-r from-gray-300 to-gray-400 text-white text-sm font-bold px-3 py-1 rounded-full">
                {entries[1].score}
              </div>
              <span className="text-2xl mt-1">🥈</span>
            </div>
            {/* 第一名 */}
            <div className="flex flex-col items-center -mt-4">
              <span className="text-3xl mb-1">👑</span>
              <div className="w-16 h-16 rounded-full bg-gradient-to-br from-yellow-400 to-amber-500 flex items-center justify-center text-white text-2xl font-bold shadow-lg ring-2 ring-yellow-300">
                {entries[0].username.charAt(0).toUpperCase()}
              </div>
              <span className="text-sm font-bold text-gray-800 mt-1 max-w-[72px] truncate">{entries[0].username}</span>
              <div className="mt-1 bg-gradient-to-r from-yellow-400 to-amber-500 text-white text-base font-bold px-4 py-1 rounded-full shadow">
                {entries[0].score}
              </div>
            </div>
            {/* 第三名 */}
            <div className="flex flex-col items-center">
              <div className="w-14 h-14 rounded-full bg-gradient-to-br from-amber-600 to-amber-700 flex items-center justify-center text-white text-xl font-bold shadow-md">
                {entries[2].username.charAt(0).toUpperCase()}
              </div>
              <span className="text-xs font-medium text-gray-600 mt-1 max-w-[64px] truncate">{entries[2].username}</span>
              <div className="mt-1 bg-gradient-to-r from-amber-600 to-amber-700 text-white text-sm font-bold px-3 py-1 rounded-full">
                {entries[2].score}
              </div>
              <span className="text-2xl mt-1">🥉</span>
            </div>
          </div>
        )}

        {/* 排行列表 */}
        <div className="bg-white rounded-2xl shadow-sm border border-pink-100 overflow-hidden">
          <div className="px-4 py-3 bg-gradient-to-r from-pink-50 to-rose-50 border-b border-pink-100">
            <h2 className="text-sm font-semibold text-gray-600">TOP 20 哄人大师榜</h2>
          </div>

          {loading ? (
            <div className="py-12 text-center text-gray-400">加载中...</div>
          ) : entries.length === 0 ? (
            <div className="py-12 text-center">
              <p className="text-gray-400 text-4xl mb-3">🏅</p>
              <p className="text-gray-400">暂无上榜记录</p>
              <p className="text-gray-300 text-sm mt-1">快去哄人成为第一个上榜的吧！</p>
            </div>
          ) : (
            <div className="divide-y divide-pink-50">
              {entries.map((entry, index) => {
                const rank = index + 1;
                const isCurrentUser = currentUser && currentUser.id === entry.user_id;
                const rankStyle = RANK_STYLES[rank];

                return (
                  <div
                    key={entry.id}
                    className={`flex items-center px-4 py-3 transition-colors ${
                      isCurrentUser
                        ? 'bg-pink-50 border-l-4 border-l-pink-400'
                        : 'hover:bg-pink-50/50'
                    }`}
                  >
                    {/* 排名 */}
                    <div className="w-10 flex-shrink-0">
                      {rankStyle ? (
                        <span className="text-xl">{rankStyle.emoji}</span>
                      ) : (
                        <span className="text-sm font-bold text-gray-400">{rank}</span>
                      )}
                    </div>

                    {/* 用户信息 */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className={`font-semibold text-sm truncate ${isCurrentUser ? 'text-pink-600' : 'text-gray-800'}`}>
                          {entry.username}
                          {isCurrentUser && <span className="text-xs text-pink-400 ml-1">（我）</span>}
                        </span>
                        <span className="inline-flex items-center px-1.5 py-0.5 rounded text-xs bg-pink-50 text-pink-500 flex-shrink-0">
                          {GENDER_LABELS[entry.gender] || entry.gender}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className="text-xs text-gray-400">
                          {PERSONALITY_LABELS[entry.personality] || entry.personality}
                        </span>
                        <span className="text-xs text-gray-300">·</span>
                        <span className="text-xs text-gray-400 truncate max-w-[120px]">
                          {entry.scene_title}
                        </span>
                      </div>
                    </div>

                    {/* 分数和时间 */}
                    <div className="flex-shrink-0 text-right ml-3">
                      <div className={`text-lg font-bold ${getScoreColor(entry.score)}`}>
                        {entry.score}
                      </div>
                      <div className="text-xs text-gray-300">
                        {formatDate(entry.created_at)}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* 未登录提示 */}
        {!currentUser && (
          <div className="mt-6 text-center">
            <p className="text-sm text-gray-400 mb-3">登录后游戏成绩即可上榜</p>
            <Link
              href="/login"
              className="inline-flex items-center gap-1 px-6 py-2 bg-gradient-to-r from-pink-400 to-rose-400 text-white rounded-full text-sm font-medium shadow hover:shadow-md transition-shadow"
            >
              去登录
            </Link>
          </div>
        )}

        {/* 去玩按钮 */}
        <div className="mt-6 text-center">
          <Link
            href="/"
            className="inline-flex items-center gap-1 px-6 py-2.5 bg-gradient-to-r from-pink-500 to-rose-500 text-white rounded-full font-medium shadow hover:shadow-md transition-shadow"
          >
            🎮 开始哄人
          </Link>
        </div>
      </div>
    </div>
  );
}
