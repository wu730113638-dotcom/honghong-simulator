import type { Metadata } from 'next';
import { Inspector } from 'react-dev-inspector';
import './globals.css';

export const metadata: Metadata = {
  title: {
    default: '哄哄模拟器 | 恋爱哄人小游戏',
    template: '%s | 哄哄模拟器',
  },
  description:
    '一款轻松可爱的恋爱哄人模拟器，选择场景和角色性格，在互动对话中练习哄人技巧，看看你是哄人大师还是钢铁直男！',
  keywords: [
    '哄哄模拟器',
    '哄女友',
    '哄男友',
    '恋爱游戏',
    '互动对话',
    '情商训练',
  ],
  openGraph: {
    title: '哄哄模拟器 | 恋爱哄人小游戏',
    description:
      '选择场景，选择性格，来一场甜蜜又刺激的哄人挑战吧！',
    locale: 'zh_CN',
    type: 'website',
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const isDev = process.env.COZE_PROJECT_ENV === 'DEV';

  return (
    <html lang="zh-CN">
      <body className={`antialiased min-h-screen`}>
        {isDev && <Inspector />}
        {children}
      </body>
    </html>
  );
}
