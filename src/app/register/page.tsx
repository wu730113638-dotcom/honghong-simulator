'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function RegisterPage() {
  const router = useRouter();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (password !== confirmPassword) {
      setError('两次密码输入不一致');
      return;
    }

    if (password.length < 6) {
      setError('密码长度至少6位');
      return;
    }

    setLoading(true);

    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });
      const data = await res.json() as { success?: boolean; error?: string };

      if (data.success) {
        router.push('/');
      } else {
        setError(data.error || '注册失败');
      }
    } catch {
      setError('网络错误，请稍后重试');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4" style={{ background: 'oklch(0.98 0.01 90)' }}>
      <div className="w-full max-w-sm">
        {/* Logo Area */}
        <div className="text-center mb-8">
          <div className="text-5xl mb-3">💕</div>
          <h1 className="text-2xl font-bold" style={{ color: 'oklch(0.25 0.02 60)' }}>加入哄哄模拟器</h1>
          <p className="text-sm mt-1" style={{ color: 'oklch(0.55 0.02 60)' }}>注册账号，开始你的哄人之旅</p>
        </div>

        {/* Register Form */}
        <form onSubmit={handleSubmit} className="rounded-2xl p-6 shadow-lg" style={{ background: 'oklch(0.99 0.02 350)' }}>
          {error && (
            <div className="mb-4 p-3 rounded-lg text-sm text-red-600 bg-red-50">
              {error}
            </div>
          )}

          <div className="mb-4">
            <label className="block text-sm font-medium mb-1.5" style={{ color: 'oklch(0.25 0.02 60)' }}>
              用户名
            </label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="取个好听的名字"
              className="w-full px-4 py-2.5 rounded-xl border-2 text-sm outline-none transition-colors"
              style={{ borderColor: 'oklch(0.90 0.08 20)', background: 'white', color: 'oklch(0.25 0.02 60)' }}
              onFocus={(e) => e.target.style.borderColor = 'oklch(0.75 0.15 350)'}
              onBlur={(e) => e.target.style.borderColor = 'oklch(0.90 0.08 20)'}
              required
              minLength={2}
              maxLength={50}
            />
          </div>

          <div className="mb-4">
            <label className="block text-sm font-medium mb-1.5" style={{ color: 'oklch(0.25 0.02 60)' }}>
              密码
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="至少6位密码"
              className="w-full px-4 py-2.5 rounded-xl border-2 text-sm outline-none transition-colors"
              style={{ borderColor: 'oklch(0.90 0.08 20)', background: 'white', color: 'oklch(0.25 0.02 60)' }}
              onFocus={(e) => e.target.style.borderColor = 'oklch(0.75 0.15 350)'}
              onBlur={(e) => e.target.style.borderColor = 'oklch(0.90 0.08 20)'}
              required
              minLength={6}
            />
          </div>

          <div className="mb-5">
            <label className="block text-sm font-medium mb-1.5" style={{ color: 'oklch(0.25 0.02 60)' }}>
              确认密码
            </label>
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="再输一次密码"
              className="w-full px-4 py-2.5 rounded-xl border-2 text-sm outline-none transition-colors"
              style={{ borderColor: 'oklch(0.90 0.08 20)', background: 'white', color: 'oklch(0.25 0.02 60)' }}
              onFocus={(e) => e.target.style.borderColor = 'oklch(0.75 0.15 350)'}
              onBlur={(e) => e.target.style.borderColor = 'oklch(0.90 0.08 20)'}
              required
              minLength={6}
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 rounded-xl text-white font-medium text-sm transition-all hover:opacity-90 disabled:opacity-50"
            style={{ background: 'oklch(0.75 0.15 350)' }}
          >
            {loading ? '注册中...' : '注册'}
          </button>
        </form>

        <div className="text-center mt-5">
          <span className="text-sm" style={{ color: 'oklch(0.55 0.02 60)' }}>
            已有账号？
            <Link href="/login" className="font-medium hover:underline" style={{ color: 'oklch(0.75 0.15 350)' }}>
              去登录
            </Link>
          </span>
        </div>
      </div>
    </div>
  );
}
