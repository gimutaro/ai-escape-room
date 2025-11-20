'use client';

import dynamic from 'next/dynamic';

const GameApp = dynamic(() => import('../App'), { ssr: false });

export default function Page() {
  return (
    <main className="min-h-screen w-full">
      <GameApp />
    </main>
  );
}
