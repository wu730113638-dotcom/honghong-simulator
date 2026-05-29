import { NextResponse } from 'next/server';
import { getSupabaseClient } from '@/storage/database/supabase-client';

export async function GET() {
  try {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase
      .from('leaderboard')
      .select('id, user_id, username, score, personality, gender, scene_title, created_at')
      .order('score', { ascending: false })
      .limit(20);

    if (error) {
      console.error('获取排行榜失败:', error);
      return NextResponse.json({ error: '获取排行榜失败' }, { status: 500 });
    }

    return NextResponse.json({ leaderboard: data });
  } catch (err) {
    console.error('排行榜接口异常:', err);
    return NextResponse.json({ error: '服务器错误' }, { status: 500 });
  }
}
