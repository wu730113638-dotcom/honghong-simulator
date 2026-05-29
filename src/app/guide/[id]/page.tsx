'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';

interface ArticleDetail {
  id: number;
  title: string;
  summary: string;
  content: string;
  created_at: string;
}

export default function ArticleDetailPage() {
  const [mounted, setMounted] = useState(false);
  const [article, setArticle] = useState<ArticleDetail | null>(null);
  const [loading, setLoading] = useState(true);

  const params = useParams();
  const articleId = params.id as string;

  useEffect(() => { setMounted(true); }, []);

  useEffect(() => {
    if (mounted && articleId) {
      fetch(`/api/articles/${articleId}`)
        .then(res => res.json())
        .then(data => {
          if (data.article) setArticle(data.article);
        })
        .catch(() => {})
        .finally(() => setLoading(false));
    }
  }, [mounted, articleId]);

  if (!mounted) return null;

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FEF7EE] flex items-center justify-center">
        <div className="text-center">
          <div className="animate-bounce text-3xl mb-3">📖</div>
          <p className="text-gray-400">加载中...</p>
        </div>
      </div>
    );
  }

  if (!article) {
    return (
      <div className="min-h-screen bg-[#FEF7EE] flex items-center justify-center">
        <div className="text-center">
          <p className="text-6xl mb-4">😿</p>
          <p className="text-gray-500 mb-4">文章找不到了</p>
          <Link href="/guide" className="text-pink-500 hover:underline">
            返回攻略列表
          </Link>
        </div>
      </div>
    );
  }

  const paragraphs = article.content.split('\n').filter((p) => p.trim());

  return (
    <div className="min-h-screen bg-[#FEF7EE]">
      {/* 顶栏 */}
      <div className="sticky top-0 z-10 bg-white/80 backdrop-blur-sm border-b border-pink-100">
        <div className="max-w-lg mx-auto px-4 py-3 flex items-center gap-3">
          <Link
            href="/guide"
            className="w-8 h-8 flex items-center justify-center rounded-full bg-pink-50 text-pink-500 hover:bg-pink-100 transition-colors"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="15 18 9 12 15 6" />
            </svg>
          </Link>
          <h1 className="text-lg font-bold text-gray-800">恋爱攻略</h1>
        </div>
      </div>

      {/* 文章内容 */}
      <div className="max-w-lg mx-auto px-4 pt-6 pb-8">
        {/* 标题区 */}
        <div className="mb-6">
          <div className="flex items-center gap-3 mb-3">
            <span className="text-4xl">💡</span>
            <h1 className="text-2xl font-bold text-gray-800 leading-tight">{article.title}</h1>
          </div>
          <div className="flex items-center gap-3">
            <div className="h-0.5 w-16 bg-gradient-to-r from-pink-400 to-orange-300 rounded-full" />
            <span className="text-xs text-gray-400">
              {new Date(article.created_at).toLocaleDateString('zh-CN')}
            </span>
          </div>
        </div>

        {/* 正文 */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-pink-100">
          <div className="space-y-4">
            {paragraphs.map((paragraph, index) => (
              <p key={index} className="text-[15px] text-gray-700 leading-[1.8]">
                {paragraph}
              </p>
            ))}
          </div>
        </div>

        {/* 底部 */}
        <div className="mt-6 text-center">
          <Link
            href="/guide"
            className="inline-flex items-center gap-2 px-6 py-2.5 bg-gradient-to-r from-pink-400 to-orange-300 text-white rounded-full text-sm font-medium hover:shadow-md transition-shadow"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="15 18 9 12 15 6" />
            </svg>
            返回攻略列表
          </Link>
        </div>

        {/* 试试游戏入口 */}
        <div className="mt-6 bg-gradient-to-r from-pink-50 to-orange-50 rounded-2xl p-5 border border-pink-200">
          <p className="text-sm text-gray-600 mb-3">学完了攻略，来试试实战吧！</p>
          <Link
            href="/"
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-white text-pink-500 rounded-full text-sm font-bold shadow-sm hover:shadow-md transition-shadow border border-pink-200"
          >
            🎮 开始哄人挑战
          </Link>
        </div>
      </div>
    </div>
  );
}
