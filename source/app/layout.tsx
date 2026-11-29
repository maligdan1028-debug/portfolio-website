import type { Metadata } from 'next';
import './globals.css';
import { DotBackground } from './dot-background';
export const metadata: Metadata = { title: 'Portfolio — Selected Works', description: '独立创作者的作品集。探索作品，开启新的合作。' };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="zh-CN"><body><DotBackground />{children}</body></html>;
}
