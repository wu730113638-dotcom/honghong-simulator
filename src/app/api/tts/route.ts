import { NextRequest, NextResponse } from 'next/server';
import { TTSClient, Config, HeaderUtils } from 'coze-coding-dev-sdk';
import type { PersonalityType, Gender } from '@/lib/game-types';
import { getPersonalities } from '@/lib/game-data';

export async function POST(request: NextRequest) {
  try {
    const { text, personality, gender = 'girlfriend' } = await request.json() as { text: string; personality: PersonalityType; gender?: Gender };

    if (!text) {
      return NextResponse.json({ error: '文字不能为空' }, { status: 400 });
    }

    const safeGender: Gender = gender === 'boyfriend' ? 'boyfriend' : 'girlfriend';
    const personalities = getPersonalities(safeGender);

    const personalityConfig = personality && personalities[personality]
      ? personalities[personality]
      : personalities.tsundere;

    const customHeaders = HeaderUtils.extractForwardHeaders(request.headers);
    const config = new Config();
    const client = new TTSClient(config, customHeaders);

    const response = await client.synthesize({
      uid: 'honghong-simulator',
      text,
      speaker: personalityConfig.speaker,
      audioFormat: 'mp3',
      sampleRate: 24000,
    });

    return NextResponse.json({ audioUri: response.audioUri });
  } catch (error) {
    console.error('TTS error:', error);
    return NextResponse.json({ error: '语音合成失败' }, { status: 500 });
  }
}
