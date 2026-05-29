import { NextRequest, NextResponse } from 'next/server';
import { LLMClient, Config, HeaderUtils } from 'coze-coding-dev-sdk';
import type { ReviewRequest, ReviewResponse, ScoreLevel, Gender } from '@/lib/game-types';
import { getPersonalities, getPartnerLabel } from '@/lib/game-data';

export async function POST(request: NextRequest) {
  try {
    const { gameState } = await request.json() as ReviewRequest;

    if (!gameState) {
      return NextResponse.json({ error: '参数缺失' }, { status: 400 });
    }

    const gender: Gender = gameState.gender === 'boyfriend' ? 'boyfriend' : 'girlfriend';
    const isWin = gameState.moodValue >= 60;
    const finalMood = gameState.moodValue;
    const finalLabel = gameState.moodLabel;
    const partnerLabel = getPartnerLabel(gender);
    const playerLabel = gender === 'boyfriend' ? '女友' : '男友';

    // 计算评分等级
    let scoreLevel: ScoreLevel;
    if (finalMood >= 90) scoreLevel = '哄人大师';
    else if (finalMood >= 75) scoreLevel = '恋爱达人';
    else if (finalMood >= 60) scoreLevel = '情感学徒';
    else if (finalMood >= 40) scoreLevel = '哄人新手';
    else scoreLevel = '钢铁直男';

    // 构建回合详情
    const roundDetails = gameState.messages
      .filter(m => m.role === 'player')
      .map((m, i) => ({
        round: i + 1,
        choiceText: m.content,
        moodDelta: 0, // 前端已有数据可补
      }));

    // 让 AI 生成趣味点评
    const personalities = getPersonalities(gender);
    const personalityConfig = personalities[gameState.personality];
    const dialogueHistory = gameState.messages
      .map(m => `${m.role === 'partner' ? `${partnerLabel}(${personalityConfig.name})` : `玩家(${playerLabel})`}：${m.content}`)
      .join('\n');

    const systemPrompt = `你是一个恋爱点评大师，风格幽默犀利。请根据以下游戏数据给玩家一个趣味点评。

游戏数据：
- 场景：${gameState.sceneTitle}
- 对方角色：${partnerLabel}，性格：${personalityConfig.name}
- 玩家角色：${playerLabel}
- 最终心情值：${finalMood}/100
- 结果：${isWin ? '哄成功' : '哄失败'}
- 评分：${scoreLevel}
- 对话过程：
${dialogueHistory}

点评要求：
1. 2-4句话，风趣幽默
2. 如果哄失败了，要犀利吐槽（如"你这哄人水平，建议从幼儿园重修"）
3. 如果哄成功了，也要调侃一下（如"居然被你蒙混过关了，下次可没这么好运"）
4. 点评要结合具体对话内容，不要泛泛而谈
5. 点评中可以适当提到对方是${partnerLabel}，增加代入感
6. 只输出点评文字，不要输出其他内容`;

    const customHeaders = HeaderUtils.extractForwardHeaders(request.headers);
    const config = new Config();
    const client = new LLMClient(config, customHeaders);

    const messages = [
      { role: 'system' as const, content: systemPrompt },
      { role: 'user' as const, content: '请给出你的趣味点评。' },
    ];

    let review = isWin
      ? `恭喜你哄${partnerLabel}成功！虽然过程有些曲折，但结局是好的嘛~`
      : `哄${partnerLabel}失败！建议回去好好修炼一下情商再来挑战吧！`;

    try {
      const response = await client.invoke(messages, {
        model: 'doubao-seed-2-0-lite-260215',
        temperature: 1.0,
      });
      if (response.content?.trim()) {
        review = response.content.trim();
      }
    } catch (e) {
      console.error('Review generation error:', e);
    }

    const result: ReviewResponse = {
      isWin,
      finalMood,
      finalLabel,
      scoreLevel,
      roundDetails,
      review,
    };

    return NextResponse.json(result);
  } catch (error) {
    console.error('Review error:', error);
    return NextResponse.json({ error: '点评生成失败' }, { status: 500 });
  }
}
