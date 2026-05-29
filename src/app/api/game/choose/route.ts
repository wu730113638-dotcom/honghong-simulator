import { NextRequest, NextResponse } from 'next/server';
import { LLMClient, Config, HeaderUtils } from 'coze-coding-dev-sdk';
import type { ChooseRequest, ChooseResponse, ChoiceOption, MoodLabel, Gender } from '@/lib/game-types';
import { getPersonalities, getMoodLabel } from '@/lib/game-data';

export async function POST(request: NextRequest) {
  try {
    const { gameState, choiceId, choiceText } = await request.json() as ChooseRequest;

    if (!gameState || !choiceText) {
      return NextResponse.json({ error: '参数缺失' }, { status: 400 });
    }

    const gender: Gender = gameState.gender === 'boyfriend' ? 'boyfriend' : 'girlfriend';
    const personalities = getPersonalities(gender);
    const personalityConfig = personalities[gameState.personality];
    const currentRound = gameState.round;
    const pronoun = gender === 'boyfriend' ? '他' : '她';
    const playerLabel = gender === 'boyfriend' ? '女友' : '男友';

    // 构建对话历史
    const dialogueHistory = gameState.messages
      .map(m => `${m.role === 'partner' ? '你' : `玩家(${playerLabel})`}：${m.content}`)
      .join('\n');

    const systemPrompt = `${personalityConfig.systemPrompt}

当前游戏状态：
- 场景：${gameState.sceneTitle}
- 当前回合：${currentRound}/10
- 当前心情值：${gameState.moodValue}/100
- 当前状态：${gameState.moodLabel}
- 对话历史：
${dialogueHistory}

玩家刚才选择了："${choiceText}"

请根据玩家的选择，给出你的回应，并计算心情值变化。

重要规则：
- 心情值范围0-100，如果心情值降到0，游戏失败（${pronoun}彻底不理对方了）
- 如果心情值升到90以上，游戏成功（${pronoun}原谅对方了）
- 回合达到10时还没成功或失败，根据最终心情值判断
- moodDelta 是本次心情变化值，范围 -25 到 +25
- 你的回应要符合你的性格特点，2-3句话
- 心情值变化要合理：真诚道歉+理解对方→提升；敷衍/怼人→降低

请严格按照以下JSON格式输出，不要输出其他内容：
{
  "reply": "你的回应",
  "moodDelta": 心情变化值（-25到+25的整数）,
  "options": [
    {"id":"opt-1","text":"选项1"},
    {"id":"opt-2","text":"选项2"},
    {"id":"opt-3","text":"选项3"},
    {"id":"opt-4","text":"选项4"}
  ]
}

选项要求：
- 4个选项中，1-2个好选项、1-2个普通选项、1个坏选项
- 选项是玩家(${playerLabel})说的话，10字以内
- 如果游戏已结束（心情归零或满值），options 设为空数组`;

    const customHeaders = HeaderUtils.extractForwardHeaders(request.headers);
    const config = new Config();
    const client = new LLMClient(config, customHeaders);

    const messages = [
      { role: 'system' as const, content: systemPrompt },
      { role: 'user' as const, content: `我选择：${choiceText}` },
    ];

    const response = await client.invoke(messages, {
      model: 'doubao-seed-2-0-lite-260215',
      temperature: 0.9,
    });

    let partnerReply = '...';
    let moodDelta = 0;
    let choices: ChoiceOption[] = [];

    try {
      const content = response.content.trim();
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        if (parsed.reply) partnerReply = parsed.reply;
        if (typeof parsed.moodDelta === 'number') moodDelta = parsed.moodDelta;
        if (parsed.options && Array.isArray(parsed.options)) {
          choices = parsed.options.slice(0, 4).map((opt: { id?: string; text?: string }, i: number) => ({
            id: opt.id || `opt-${i + 1}`,
            text: opt.text || `选项${i + 1}`,
          }));
        }
      }
    } catch (e) {
      console.error('Parse choose error:', e);
    }

    // 限制 moodDelta 范围
    moodDelta = Math.max(-25, Math.min(25, moodDelta));

    const newMoodValue = Math.max(0, Math.min(100, gameState.moodValue + moodDelta));
    const newMoodLabel: MoodLabel = getMoodLabel(newMoodValue);
    const newRound = currentRound + 1;

    // 判断是否结束
    let isEnded = false;
    let endReason: 'success' | 'fail' | 'timeout' | undefined;

    if (newMoodValue <= 0) {
      isEnded = true;
      endReason = 'fail';
    } else if (newMoodValue >= 90) {
      isEnded = true;
      endReason = 'success';
    } else if (newRound > gameState.maxRounds) {
      isEnded = true;
      endReason = 'timeout';
    }

    // 如果游戏结束，清空选项
    if (isEnded) {
      choices = [];
    }

    const result: ChooseResponse = {
      partnerReply,
      moodValue: newMoodValue,
      moodLabel: newMoodLabel,
      moodDelta,
      choices,
      isEnded,
      endReason,
    };

    return NextResponse.json(result);
  } catch (error) {
    console.error('Choose error:', error);
    return NextResponse.json({ error: '对话失败' }, { status: 500 });
  }
}
