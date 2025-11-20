'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera } from '@react-three/drei';
import { GameContextType, GameState, ItemType } from './types';
import { Overlay } from './components/Overlay';
import { World } from './components/World';
import { generateRiddleForCode } from './services/geminiService';

// Generate a random 4 digit string
const generateSecretCode = () => Math.floor(1000 + Math.random() * 9000).toString();

class SceneErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; message?: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: undefined };
  }

  static getDerivedStateFromError(error: unknown) {
    return { hasError: true, message: error instanceof Error ? error.message : String(error) };
  }

  componentDidCatch(error: unknown) {
    console.error('Canvas render failed:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="absolute inset-0 flex items-center justify-center bg-black text-white z-20">
          <div className="p-4 border border-red-500 bg-red-900/40 max-w-md text-center space-y-2">
            <p className="font-bold">3D レンダリングに失敗しました。</p>
            <p className="text-sm text-red-200">
              {this.state.message || 'WebGL 初期化に問題が発生しました。リロードするか、別のブラウザ/GPU を試してください。'}
            </p>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

const App = () => {
  const [gameState, setGameState] = useState<GameState>(GameState.MENU);
  const [inventory, setInventory] = useState<ItemType[]>([]);
  const [secretCode, setSecretCode] = useState<string>(generateSecretCode());
  const [dialog, setDialog] = useState<string | null>(null);
  const [isSafeOpen, setIsSafeOpen] = useState(false);
  const [showKeypad, setShowKeypad] = useState(false);
  const [riddle, setRiddle] = useState<string | null>(null);
  const [isLoadingRiddle, setIsLoadingRiddle] = useState(false);
  const [isComputerPowered, setComputerPowered] = useState(false);
  const [webglSupported, setWebglSupported] = useState(true);

  const riddlePromise = useRef<Promise<string> | null>(null);

  // Pre-fetch riddle on mount or when secretCode changes
  useEffect(() => {
    const fetchRiddle = async () => {
      const apiPromise = generateRiddleForCode(secretCode);

      // Fallback if API is too slow (5 seconds)
      const timeoutPromise = new Promise<string>((resolve) => {
        setTimeout(() => {
          resolve(`通信レイテンシーが高すぎます。緊急プロトコル発動。\nオーバーライドコード: ${secretCode}`);
        }, 5000);
      });

      riddlePromise.current = Promise.race([apiPromise, timeoutPromise]);

      try {
        const result = await riddlePromise.current;
        setRiddle(result);
      } catch (err) {
        console.error('Background riddle generation failed:', err);
      }
    };

    fetchRiddle();
  }, [secretCode]);

  const triggerRiddle = async () => {
    if (riddle) {
      setDialog(riddle);
      return;
    }

    setIsLoadingRiddle(true);
    setDialog(null);

    try {
      const text = await (riddlePromise.current || generateRiddleForCode(secretCode));
      setRiddle(text);
      setDialog(text);
    } catch (error) {
      console.error(error);
      setDialog('システムエラー: メインフレームへの接続に失敗しました。');
    } finally {
      setIsLoadingRiddle(false);
    }
  };

  const resetGame = () => {
    const newCode = generateSecretCode();
    setSecretCode(newCode);
    setInventory([]);
    setDialog(null);
    setIsSafeOpen(false);
    setShowKeypad(false);
    setRiddle(null);
    setIsLoadingRiddle(false);
    setComputerPowered(false);
    riddlePromise.current = null;
    setGameState(GameState.MENU);
  };

  // Expose minimal debug helpers in dev to reproduce issues quickly.
  useEffect(() => {
    if (process.env.NODE_ENV === 'production') return;
    (window as any).__gameDebug = {
      addItem: (item: ItemType) =>
        setInventory((prev) => (prev.includes(item) ? prev : [...prev, item])),
      powerOn: () => setComputerPowered(true),
      setDialog,
      triggerRiddle,
    };
    return () => {
      if ((window as any).__gameDebug) {
        delete (window as any).__gameDebug;
      }
    };
  }, [triggerRiddle]);

  // Check WebGL support once on mount to avoid a white screen when context creation fails.
  useEffect(() => {
    const canvas = document.createElement('canvas');
    const hasSupport = !!(
      canvas.getContext('webgl') || canvas.getContext('webgl2') || canvas.getContext('experimental-webgl')
    );
    setWebglSupported(hasSupport);
  }, []);

  const gameContext: GameContextType = {
    gameState,
    setGameState,
    inventory,
    addToInventory: (item) =>
      setInventory((prev) => (prev.includes(item) ? prev : [...prev, item])),
    secretCode,
    dialog,
    setDialog,
    isSafeOpen,
    openSafe: () => setIsSafeOpen(true),
    showKeypad,
    setShowKeypad,
    riddle,
    setRiddle,
    isLoadingRiddle,
    setIsLoadingRiddle,
    triggerRiddle,
    resetGame,
    isComputerPowered,
    setComputerPowered,
  };

  return (
    <div className="w-full h-screen bg-gray-800 relative overflow-hidden">
      {/* 3D Scene */}
      {webglSupported ? (
        <SceneErrorBoundary>
          <Canvas
            shadows
            className="w-full h-full"
            style={{ background: '#1a202c' }}
            gl={{ antialias: true, powerPreference: 'high-performance' }}
          >
            <PerspectiveCamera makeDefault position={[0, 4, 6]} fov={50} />
            <OrbitControls
              target={[0, 1, 0]}
              maxPolarAngle={Math.PI / 2.2}
              minDistance={3}
              maxDistance={10}
              enablePan={false}
              autoRotate={gameState === GameState.MENU}
              autoRotateSpeed={1.0}
            />
            <World game={gameContext} />
          </Canvas>
        </SceneErrorBoundary>
      ) : (
        <div className="absolute inset-0 flex items-center justify-center text-white bg-gray-900">
          <div className="p-4 border border-gray-700 bg-black/60 text-center space-y-2">
            <p className="font-bold">お使いの環境で WebGL が利用できません。</p>
            <p className="text-sm text-gray-200">別のブラウザや GPU 設定を試すか、ハードウェアアクセラレーションを有効にしてください。</p>
          </div>
        </div>
      )}

      {/* 2D UI Overlay */}
      <Overlay game={gameContext} />
    </div>
  );
};

export default App;
