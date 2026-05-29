import { NextResponse } from 'next/server';
import { getSupabaseClient } from '@/storage/database/supabase-client';
import { LLMClient, Config } from 'coze-coding-dev-sdk';

const TOPICS = [
  '如何在吵架时不翻旧账',
  '冷战比吵架更可怕的3个理由',
  '怎样表达不满又不伤感情',
  '恋爱中的情绪价值到底有多重要',
  '对方说"没事"的时候到底在想什么',
  '为什么越亲密越容易吵架',
  '如何在生气时控制住不拉黑对方',
  '分手后的第一次复联怎么开口',
  '异地恋吵架怎么哄才有效',
  '对象吃醋了怎么办',
  '怎么区分"作"和"真的委屈"',
  '被误解时应该先解释还是先哄',
  '恋爱中哪些话绝对不能说',
  '怎么判断对方是真的生气还是在撒娇',
  '吵架后谁先低头真的重要吗',
];

export async function POST() {
  try {
    // 随机选择一个主题
    const topic = TOPICS[Math.floor(Math.random() * TOPICS.length)];

    // 调用 LLM 生成文章
    const config = new Config({
      apiKey: process.env.COZE_WORKLOAD_IDENTITY_API_KEY,
      baseUrl: process.env.COZE_INTEGRATION_BASE_URL,
      modelBaseUrl: process.env.COZE_INTEGRATION_MODEL_BASE_URL,
    });
    const client = new LLMClient(config);

    const messages = [
      {
        role: 'system' as const,
        content: '你是一个轻松幽默的恋爱专栏作家，擅长用网络用语和梗来写恋爱攻略文章。文章标题要吸引人，摘要要简短有趣，正文300-500字。请严格按照以下JSON格式输出，不要输出其他内容：{"title":"标题","summary":"摘要","content":"正文内容"}',
      },
      {
        role: 'user' as const,
        content: `请写一篇关于"${topic}"的恋爱沟通技巧文章。要求轻松幽默，像跟朋友聊天一样，可以用网络用语和梗。请严格按JSON格式输出：{"title":"标题","summary":"20字以内摘要","content":"300-500字正文"}`,
      },
    ];

    const llmConfig = { model: 'doubao-seed-2-0-lite-260215' };
    const response = await client.invoke(messages, llmConfig);
    const text = response.content || '';

    // 解析 LLM 返回的 JSON
    let articleData: { title: string; summary: string; content: string };
    try {
      // 尝试提取 JSON 部分
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (!jsonMatch) throw new Error('LLM 未返回有效 JSON');
      articleData = JSON.parse(jsonMatch[0]);
    } catch (parseErr) {
      const errMsg = parseErr instanceof Error ? parseErr.message : 'parse error';
      return NextResponse.json({ error: `文章生成格式异常: ${errMsg}` }, { status: 500 });
    }

    if (!articleData.title || !articleData.summary || !articleData.content) {
      return NextResponse.json({ error: '文章内容不完整，请重试' }, { status: 500 });
    }

    // 保存到数据库
    const supabase = getSupabaseClient();
    const { data, error } = await supabase
      .from('articles')
      .insert({
        title: articleData.title,
        summary: articleData.summary,
        content: articleData.content,
      })
      .select('id, title, summary, content, created_at')
      .single();

    if (error) {
      throw new Error(`保存文章失败: ${error.message}`);
    }

    return NextResponse.json({ article: data });
  } catch (err) {
    const message = err instanceof Error ? err.message : '未知错误';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
