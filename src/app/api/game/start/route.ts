import { NextRequest, NextResponse } from 'next/server';
import { LLMClient, Config, HeaderUtils } from 'coze-coding-dev-sdk';
import type { StartGameRequest, StartGameResponse, GameState, ChoiceOption, Gender } from '@/lib/game-types';
import { getPersonalities, getPresetScenes, getMoodLabel } from '@/lib/game-data';

export async function POST(request: NextRequest) {
  try {
    const { sceneId, personality, gender = 'girlfriend' } = await request.json() as StartGameRequest & { gender?: Gender };
    const safeGender: Gender = gender === 'boyfriend' ? 'boyfriend' : 'girlfriend';

    const personalities = getPersonalities(safeGender);
    if (!personality || !personalities[personality]) {
      return NextResponse.json({ error: '无效的角色性格' }, { status: 400 });
    }

    // 查找场景
    const presetScenes = getPresetScenes(safeGender);
    let scene = presetScenes.find(s => s.id === sceneId);
    if (!scene) {
      scene = presetScenes[0]; // fallback
    }

    const personalityConfig = personalities[personality];
    const pronoun = safeGender === 'boyfriend' ? '他' : '她';

    const customHeaders = HeaderUtils.extractForwardHeaders(request.headers);
    const config = new Config();
    const client = new LLMClient(config, customHeaders);

    // 让 AI 生成开场白和选项
    const systemPrompt = `${personalityConfig.systemPrompt}

当前场景：${scene.title} - ${scene.description}
你的初始心情值是30（满分100），你正在生气中。

请按照以下JSON格式输出，不要输出其他内容：
{
  "openingLine": "你的开场白（2-3句话表达你的愤怒/不满，要符合你的性格特点）",
  "options": [
    {"id":"opt-1","text":"选项1内容"},
    {"id":"opt-2","text":"选项2内容"},
    {"id":"opt-3","text":"选项3内容"},
    {"id":"opt-4","text":"选项4内容"}
  ]
}

选项要求：
- 4个选项中，1-2个是"好选项"（能提升心情），1-2个是"普通选项"（微调），1个是"坏选项"（降低心情）
- 选项要符合玩家视角，是玩家可能说的话（玩家是${safeGender === 'boyfriend' ? '女友' : '男友'}）
- 选项文字简短有力，10字以内`;

    const messages = [
      { role: 'system' as const, content: systemPrompt },
      { role: 'user' as const, content: '游戏开始，请生成你的开场白和玩家的选项。' },
    ];

    const response = await client.invoke(messages, {
      model: 'doubao-seed-2-0-lite-260215',
      temperature: 0.9,
    });

    let openingLine = `哼！${scene.title}这件事你打算怎么解释？`;
    let choices: ChoiceOption[] = [
      { id: 'opt-1', text: '主动道歉认错' },
      { id: 'opt-2', text: '解释原因' },
      { id: 'opt-3', text: '买好吃的哄' },
      { id: 'opt-4', text: '沉默不说话' },
    ];

    try {
      const content = response.content.trim();
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        if (parsed.openingLine) openingLine = parsed.openingLine;
        if (parsed.options && Array.isArray(parsed.options) && parsed.options.length >= 2) {
          choices = parsed.options.slice(0, 4).map((opt: { id?: string; text?: string }, i: number) => ({
            id: opt.id || `opt-${i + 1}`,
            text: opt.text || `选项${i + 1}`,
          }));
        }
      }
    } catch (e) {
      console.error('Parse opening error:', e);
    }

    const initialMood = 30;
    const moodLabel = getMoodLabel(initialMood);

    const gameState: GameState = {
      sceneId: scene.id,
      sceneTitle: scene.title,
      personality,
      gender: safeGender,
      messages: [
        {
          role: 'partner',
          content: openingLine,
          moodValue: initialMood,
          moodLabel,
        },
      ],
      moodValue: initialMood,
      moodLabel,
      round: 1,
      maxRounds: 10,
      isEnded: false,
      choices,
    };

    return NextResponse.json({ gameState } as StartGameResponse);
  } catch (error) {
    console.error('Start game error:', error);
    return NextResponse.json({ error: '开始游戏失败' }, { status: 500 });
  }
}
