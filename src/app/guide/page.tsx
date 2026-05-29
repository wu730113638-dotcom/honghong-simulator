'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';

interface Article {
  id: number;
  title: string;
  summary: string;
  created_at: string;
}

export default function GuidePage() {
  const [mounted, setMounted] = useState(false);
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);

  const fetchArticles = useCallback(async () => {
    try {
      const res = await fetch('/api/articles');
      const data = await res.json();
      if (data.articles) {
        setArticles(data.articles);
      }
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { setMounted(true); }, []);
  useEffect(() => {
    if (mounted) fetchArticles();
  }, [mounted, fetchArticles]);

  const handleGenerate = async () => {
    setGenerating(true);
    try {
      const res = await fetch('/api/articles/generate', { method: 'POST' });
      const data = await res.json();
      if (data.article) {
        setArticles(prev => [data.article, ...prev]);
      }
    } catch {
      // ignore
    } finally {
      setGenerating(false);
    }
  };

  if (!mounted) return null;

  return (
    <div className="min-h-screen bg-[#FEF7EE]">
      {/* 顶栏 */}
      <div className="sticky top-0 z-10 bg-white/80 backdrop-blur-sm border-b border-pink-100">
        <div className="max-w-lg mx-auto px-4 py-3 flex items-center gap-3">
          <Link
            href="/"
            className="w-8 h-8 flex items-center justify-center rounded-full bg-pink-50 text-pink-500 hover:bg-pink-100 transition-colors"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="15 18 9 12 15 6" />
            </svg>
          </Link>
          <h1 className="text-lg font-bold text-gray-800 flex items-center gap-2">
            <span>📖</span> 恋爱攻略
          </h1>
        </div>
      </div>

      {/* 头部装饰 */}
      <div className="max-w-lg mx-auto px-4 pt-6 pb-4">
        <div className="bg-gradient-to-r from-pink-400 to-orange-300 rounded-2xl p-5 text-white shadow-md">
          <h2 className="text-xl font-bold mb-1">恋爱小课堂</h2>
          <p className="text-sm opacity-90">不会哄人？来看看这些实用攻略，让你从直男/直女变身哄人高手 ✨</p>
        </div>
      </div>

      {/* 生成新文章按钮 */}
      <div className="max-w-lg mx-auto px-4 pb-3">
        <button
          onClick={handleGenerate}
          disabled={generating}
          className="w-full py-3 rounded-2xl font-bold text-sm transition-all duration-200 flex items-center justify-center gap-2 border-2 border-dashed border-pink-300 bg-pink-50 text-pink-500 hover:bg-pink-100 hover:border-pink-400 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {generating ? (
            <>
              <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none">
                <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" className="opacity-25" />
                <path d="M4 12a8 8 0 018-8" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
              </svg>
              AI 正在创作中...
            </>
          ) : (
            <>
              <span className="text-lg">✨</span> AI 生成新攻略
            </>
          )}
        </button>
      </div>

      {/* 文章列表 */}
      <div className="max-w-lg mx-auto px-4 pb-8 space-y-4">
        {loading ? (
          <div className="text-center py-12 text-gray-400">
            <div className="animate-bounce text-3xl mb-3">📖</div>
            <p>加载中...</p>
          </div>
        ) : articles.length === 0 ? (
          <div className="text-center py-12 text-gray-400">
            <div className="text-3xl mb-3">📝</div>
            <p>暂无文章，点击上方按钮生成一篇吧！</p>
          </div>
        ) : (
          articles.map((article, index) => (
            <Link key={article.id} href={`/guide/${article.id}`}>
              <div
                className="bg-white rounded-2xl p-5 shadow-sm border border-pink-100 hover:border-pink-300 hover:shadow-md transition-all duration-200 cursor-pointer group"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-xl bg-pink-50 flex items-center justify-center text-2xl flex-shrink-0 group-hover:scale-110 transition-transform">
                    💡
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-bold text-gray-800 text-base mb-1.5 group-hover:text-pink-500 transition-colors">
                      {article.title}
                    </h3>
                    <p className="text-sm text-gray-500 leading-relaxed line-clamp-2">
                      {article.summary}
                    </p>
                    <p className="text-xs text-gray-300 mt-1.5">
                      {new Date(article.created_at).toLocaleDateString('zh-CN')}
                    </p>
                  </div>
                  <svg
                    className="w-5 h-5 text-gray-300 group-hover:text-pink-400 flex-shrink-0 mt-1 transition-colors"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <polyline points="9 18 15 12 9 6" />
                  </svg>
                </div>
              </div>
            </Link>
          ))
        )}
      </div>
    </div>
  );
}
