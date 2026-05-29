// 游戏类型定义

/** 性别类型 */
export type Gender = 'girlfriend' | 'boyfriend';

/** 角色性格类型 */
export type PersonalityType = 'tsundere' | 'cold' | 'dramatic' | 'rational';

/** 角色性格配置 */
export interface Personality {
  id: PersonalityType;
  name: string;
  emoji: string;
  description: string;
  speaker: string; // TTS voice ID
  systemPrompt: string;
}

/** 游戏场景 */
export interface GameScene {
  id: string;
  title: string;
  description: string;
  isPreset: boolean;
  gender: Gender; // 场景适用的性别
}

/** 心情状态标签 */
export type MoodLabel = '暴怒' | '生气' | '烦躁' | '委屈' | '动摇' | '心软' | '开心' | '原谅';

/** 对话消息 */
export interface ChatMessage {
  role: 'partner' | 'player';
  content: string;
  moodValue?: number;
  moodLabel?: MoodLabel;
}

/** 选项 */
export interface ChoiceOption {
  id: string;
  text: string;
}

/** 游戏状态 */
export interface GameState {
  sceneId: string;
  sceneTitle: string;
  personality: PersonalityType;
  gender: Gender;
  messages: ChatMessage[];
  moodValue: number; // 0-100
  moodLabel: MoodLabel;
  round: number; // 当前回合 1-10
  maxRounds: number;
  isEnded: boolean;
  endReason?: 'success' | 'fail' | 'timeout';
  choices: ChoiceOption[];
}

/** 游戏开始请求 */
export interface StartGameRequest {
  sceneId: string;
  personality: PersonalityType;
  gender: Gender;
}

/** 游戏开始响应 */
export interface StartGameResponse {
  gameState: GameState;
}

/** 选择选项请求 */
export interface ChooseRequest {
  gameState: GameState;
  choiceId: string;
  choiceText: string;
}

/** 选择选项响应 */
export interface ChooseResponse {
  partnerReply: string;
  moodValue: number;
  moodLabel: MoodLabel;
  moodDelta: number;
  choices: ChoiceOption[];
  isEnded: boolean;
  endReason?: 'success' | 'fail' | 'timeout';
}

/** 结局点评请求 */
export interface ReviewRequest {
  gameState: GameState;
}

/** 评分等级 */
export type ScoreLevel = '钢铁直男' | '哄人新手' | '情感学徒' | '恋爱达人' | '哄人大师';

/** 结局点评响应 */
export interface ReviewResponse {
  isWin: boolean;
  finalMood: number;
  finalLabel: MoodLabel;
  scoreLevel: ScoreLevel;
  roundDetails: Array<{
    round: number;
    choiceText: string;
    moodDelta: number;
  }>;
  review: string; // AI 趣味点评
}

/** TTS 请求 */
export interface TTSRequest {
  text: string;
  personality: PersonalityType;
  gender: Gender;
}
