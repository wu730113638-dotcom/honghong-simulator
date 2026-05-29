# 项目上下文

### 版本技术栈

- **Framework**: Next.js 16 (App Router)
- **Core**: React 19
- **Language**: TypeScript 5
- **UI 组件**: shadcn/ui (基于 Radix UI)
- **Styling**: Tailwind CSS 4
- **AI Engine**: coze-coding-dev-sdk (LLM + TTS)

## 项目概述

哄哄模拟器 - 一款轻松可爱的恋爱哄人互动游戏。玩家选择生气场景和角色性格，通过选择式对话哄好对方，最终获得评分和AI趣味点评。

## 目录结构

```
├── public/                 # 静态资源
├── scripts/                # 构建与启动脚本
├── src/
│   ├── app/                # 页面路由与布局
│   │   ├── page.tsx        # 首页（选场景+选性格+恋爱攻略入口）
│   │   ├── layout.tsx      # 根布局
│   │   ├── globals.css     # 全局样式（粉色主题）
│   │   ├── game/           # 游戏对话页
│   │   │   └── page.tsx    # 微信风格对话界面
│   │   ├── guide/          # 恋爱攻略博客
│   │   │   ├── page.tsx    # 文章列表（从数据库读取）
│   │   │   └── [id]/page.tsx # 文章详情
│   │   ├── result/         # 结局页
│   │   │   └── page.tsx    # 评分+AI点评
│   │   └── api/            # 后端 API
│   │       ├── game/
│   │       │   ├── scene/route.ts   # 随机场景生成
│   │       │   ├── start/route.ts   # 开始游戏
│   │       │   ├── choose/route.ts  # 选择选项
│   │       │   └── review/route.ts  # 结局点评
│   │       ├── articles/
│   │       │   ├── route.ts         # 文章列表
│   │       │   ├── [id]/route.ts    # 文章详情
│   │       │   └── generate/route.ts # AI生成新文章
│   │       └── tts/route.ts         # TTS语音合成
│   ├── components/ui/      # Shadcn UI 组件库
│   ├── hooks/              # 自定义 Hooks
│   ├── lib/                # 工具库
│   │   ├── utils.ts        # 通用工具函数 (cn)
│   │   ├── game-types.ts   # 游戏类型定义（含Gender）
│   │   ├── game-data.ts    # 游戏数据（角色、场景、工具函数，支持男友/女友）
│   │   └── articles-data.ts # 旧文章数据（已迁移到数据库，保留备用）
│   ├── storage/database/   # Supabase 数据库
│   │   ├── supabase-client.ts # Supabase 客户端
│   │   └── shared/schema.ts   # Drizzle 表定义（articles表）
│   └── server.ts           # 自定义服务端入口
├── DESIGN.md               # 设计规范
├── next.config.ts          # Next.js 配置
├── package.json            # 项目依赖管理
└── tsconfig.json           # TypeScript 配置
```

## 核心游戏机制

1. **场景**：8个预设场景（女友+男友各8个）+ AI随机生成场景
2. **角色性格**：4种（傲娇型/冷淡型/作妖型/理性型），男友版4种（傲娇型/冷淡型/小奶狗型/理性型），各有独特TTS语音和systemPrompt
3. **性别模式**：支持"哄女友"和"哄男友"两种模式
3. **对话**：选择式，每轮2-4选项，AI根据角色性格生成回应
4. **进度**：心情值(0-100) + 状态标签（暴怒→原谅），实时可视化
5. **终局**：最多10回合，心情归零=失败，满值=成功，超时看最终值
6. **评分**：5个等级（钢铁直男→哄人大师）+ AI趣味点评

## API 接口

| 路径 | 方法 | 功能 |
|------|------|------|
| /api/game/scene | POST | 随机生成场景 |
| /api/game/start | POST | 开始游戏（返回初始对话+选项） |
| /api/game/choose | POST | 选择选项（返回对方回复+心情变化+新选项） |
| /api/game/review | POST | 结局点评（返回评分+AI点评） |
| /api/tts | POST | 文字转语音 |
| /api/articles | GET | 文章列表（从数据库读取） |
| /api/articles/[id] | GET | 文章详情（从数据库读取） |
| /api/articles/generate | POST | AI自动生成新文章并保存到数据库 |

## 包管理规范

**仅允许使用 pnpm** 作为包管理器，**严禁使用 npm 或 yarn**。

## 开发规范

### 编码规范

- 默认按 TypeScript `strict` 心智写代码
- 禁止隐式 `any` 和 `as any`
- LLM SDK 的 messages 数组中 role 字段需要使用 `as const` 确保类型正确

### next.config 配置规范

- 配置路径不要写死绝对路径，使用动态拼接

### Hydration 问题防范

- 严禁在 JSX 渲染逻辑中直接使用 typeof window、Date.now() 等
- 使用 'use client' + useEffect + useState 确保动态内容客户端渲染

## UI 设计规范

- 整体风格：轻松可爱、粉色暖调恋爱游戏
- 主色：玫瑰粉，背景：奶油白
- 详见 DESIGN.md
