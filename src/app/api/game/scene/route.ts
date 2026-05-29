import { NextRequest, NextResponse } from 'next/server';
import { LLMClient, Config, HeaderUtils } from 'coze-coding-dev-sdk';
import type { PersonalityType, Gender, GameScene } from '@/lib/game-types';
import { getPersonalities, getPresetScenes } from '@/lib/game-data';

function getRandomScenePrompt(gender: Gender): string {
  const label = gender === 'boyfriend' ? '男友' : '女友';
  const pronoun = gender === 'boyfriend' ? '他' : '她';
  return `你是一个恋爱场景生成器。请生成一个"${label}生气"的场景，要求：
1. 场景贴近日常生活，让玩家有代入感
2. 场景要有一定的"哄人"难度，不能太简单
3. 语言简洁有趣
4. 场景中是玩家（玩家${gender === 'boyfriend' ? '是女友' : '是男友'}）惹${pronoun}生气了

请严格按照以下JSON格式输出，不要输出其他内容：
{"id":"scene-random","title":"场景标题","description":"场景描述","isPreset":false}`;
}

export async function POST(request: NextRequest) {
  try {
    const { personality, gender = 'girlfriend' } = await request.json() as { personality: PersonalityType; gender?: Gender };
    const safeGender: Gender = gender === 'boyfriend' ? 'boyfriend' : 'girlfriend';

    const personalities = getPersonalities(safeGender);
    if (!personality || !personalities[personality]) {
      return NextResponse.json({ error: '无效的角色性格' }, { status: 400 });
    }

    const presetScenes = getPresetScenes(safeGender);
    const customHeaders = HeaderUtils.extractForwardHeaders(request.headers);
    const config = new Config();
    const client = new LLMClient(config, customHeaders);

    const messages = [
      { role: 'system' as const, content: getRandomScenePrompt(safeGender) },
      { role: 'user' as const, content: `请生成一个随机的${safeGender === 'boyfriend' ? '男友' : '女友'}生气场景，要求有趣且贴近生活。` },
    ];

    const response = await client.invoke(messages, {
      model: 'doubao-seed-2-0-lite-260215',
      temperature: 1.2,
    });

    // 解析 AI 返回的 JSON
    let scene: GameScene;
    try {
      const content = response.content.trim();
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      if (!jsonMatch) throw new Error('No JSON found');
      const parsed = JSON.parse(jsonMatch[0]);
      scene = {
        id: 'scene-random',
        title: parsed.title || '随机场景',
        description: parsed.description || '发生了一些让你需要哄人的事情...',
        isPreset: false,
        gender: safeGender,
      };
    } catch {
      // Fallback: 随机选一个预设场景
      const randomIndex = Math.floor(Math.random() * presetScenes.length);
      scene = { ...presetScenes[randomIndex], id: 'scene-random', isPreset: false };
    }

    return NextResponse.json({ scene });
  } catch (error) {
    console.error('Generate scene error:', error);
    // Fallback: 随机选一个预设场景
    const presetScenes = getPresetScenes('girlfriend');
    const randomIndex = Math.floor(Math.random() * presetScenes.length);
    const scene = { ...presetScenes[randomIndex], id: 'scene-random', isPreset: false };
    return NextResponse.json({ scene });
  }
}
