import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseClient } from '@/storage/database/supabase-client';

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const client = getSupabaseClient();
    const { data, error } = await client
      .from('articles')
      .select('id, title, summary, content, created_at')
      .eq('id', Number(id))
      .maybeSingle();

    if (error) throw new Error(`查询文章详情失败: ${error.message}`);
    if (!data) return NextResponse.json({ error: '文章不存在' }, { status: 404 });

    return NextResponse.json({ article: data });
  } catch (err) {
    const message = err instanceof Error ? err.message : '未知错误';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
