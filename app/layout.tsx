import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'AI脱出ゲーム',
  description: 'Next.js + TypeScript で動く 3D 脱出ゲーム',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ja">
      <body>{children}</body>
    </html>
  );
}
