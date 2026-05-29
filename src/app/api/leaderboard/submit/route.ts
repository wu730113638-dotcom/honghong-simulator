import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseClient } from '@/storage/database/supabase-client';
import { verifyToken } from '@/lib/auth';

export async function POST(request: NextRequest) {
  try {
    // 验证登录状态
    const token = request.cookies.get('token')?.value;
    if (!token) {
      return NextResponse.json({ error: '请先登录' }, { status: 401 });
    }

    const payload = await verifyToken(token);
    if (!payload) {
      return NextResponse.json({ error: '登录已过期' }, { status: 401 });
    }

    const userId = payload.userId as number;
    const username = payload.username as string;

    const body = await request.json();
    const { score, personality, gender, sceneTitle } = body;

    if (typeof score !== 'number' || score < 0 || score > 100) {
      return NextResponse.json({ error: '无效的分数' }, { status: 400 });
    }

    const supabase = getSupabaseClient();

    // 检查用户是否已有记录，只保留最高分
    const { data: existing } = await supabase
      .from('leaderboard')
      .select('id, score')
      .eq('user_id', userId)
      .single();

    if (existing) {
      // 如果新分数更高，更新记录
      if (score > existing.score) {
        const { error } = await supabase
          .from('leaderboard')
          .update({
            score,
            personality,
            gender,
            scene_title: sceneTitle,
            created_at: new Date().toISOString(),
          })
          .eq('id', existing.id);

        if (error) {
          console.error('更新排行榜失败:', error);
          return NextResponse.json({ error: '提交成绩失败' }, { status: 500 });
        }
        return NextResponse.json({ success: true, message: '刷新个人最高分！', updated: true });
      }
      return NextResponse.json({ success: true, message: '未超过最高分', updated: false });
    }

    // 新增记录
    const { error } = await supabase
      .from('leaderboard')
      .insert({
        user_id: userId,
        username,
        score,
        personality,
        gender,
        scene_title: sceneTitle,
      });

    if (error) {
      console.error('提交排行榜失败:', error);
      return NextResponse.json({ error: '提交成绩失败' }, { status: 500 });
    }

    return NextResponse.json({ success: true, message: '上榜成功！', updated: true });
  } catch (err) {
    console.error('提交成绩接口异常:', err);
    return NextResponse.json({ error: '服务器错误' }, { status: 500 });
  }
}
