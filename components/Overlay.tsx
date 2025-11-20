import React, { useEffect, useRef, useState } from 'react';
import { GameContextType, GameState, ItemType } from '../types';
import { Key, Lock, CheckCircle, XCircle, DoorOpen, Play, Plug, Disc } from 'lucide-react';

interface OverlayProps {
  game: GameContextType;
}

export const Overlay: React.FC<OverlayProps> = ({ game }) => {
  const [inputCode, setInputCode] = useState('');
  const [error, setError] = useState(false);
  const dialogRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (game.gameState !== GameState.PLAYING) return;

    const handlePointerDown = (event: PointerEvent) => {
      if (!game.dialog || game.isLoadingRiddle) return;
      if (dialogRef.current?.contains(event.target as Node)) return;
      game.setDialog(null);
    };

    window.addEventListener('pointerdown', handlePointerDown);
    return () => window.removeEventListener('pointerdown', handlePointerDown);
  }, [game.dialog, game.isLoadingRiddle, game.gameState, game.setDialog]);

  const handleKeypadPress = (num: string) => {
    if (inputCode.length < 4) {
      setInputCode((prev) => prev + num);
      setError(false);
    }
  };

  const handleClear = () => {
    setInputCode('');
    setError(false);
  };

  const handleSubmitCode = () => {
    if (inputCode === game.secretCode) {
      game.openSafe();
      game.setShowKeypad(false);
      game.setDialog('金庫が開いた。中から「出口の鍵」を見つけた！');
      game.addToInventory(ItemType.KEY);
    } else {
      setError(true);
      setTimeout(() => setInputCode(''), 500);
    }
  };

  // -- MENU STATE --
  if (game.gameState === GameState.MENU) {
    return (
      <div className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-black/80 text-white pointer-events-auto">
        <div className="text-center space-y-8 animate-fade-in max-w-md px-6">
          <div className="border-b-2 border-white pb-4 mb-8">
            <h1 className="text-5xl font-bold tracking-tighter mb-2">AI ESCAPE</h1>
            <p className="text-sm text-gray-400 tracking-widest uppercase">Neural Network Lock Sequence</p>
          </div>

          <div className="space-y-4 text-left bg-gray-900/50 p-6 rounded border border-gray-700 text-sm text-gray-300 font-mono">
            <p>{'>'} 部屋の謎を解き、脱出せよ。</p>
          </div>

          <button
            onClick={() => game.setGameState(GameState.PLAYING)}
            className="group flex items-center justify-center gap-3 w-full px-8 py-4 bg-white text-black hover:bg-gray-200 font-bold tracking-widest transition-all"
          >
            <span>START GAME</span>
            <Play size={20} className="group-hover:translate-x-1 transition-transform" />
          </button>
        </div>
      </div>
    );
  }

  // -- WON STATE --
  if (game.gameState === GameState.WON) {
    return (
      <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/90 text-white">
        <div className="text-center space-y-6 animate-fade-in">
          <DoorOpen size={80} className="mx-auto text-white" />
          <h1 className="text-6xl font-bold text-white tracking-widest">脱出成功</h1>
          <p className="text-xl text-gray-400">ミッションコンプリート</p>
          <button
            onClick={() => game.resetGame()}
            className="mt-8 px-8 py-3 border border-white hover:bg-white hover:text-black font-bold transition-all"
          >
            再起動
          </button>
        </div>
      </div>
    );
  }

  // -- PLAYING STATE --
  return (
    <div className="absolute inset-0 pointer-events-none flex flex-col justify-between p-6 z-10">
      {/* Header / Inventory */}
      <div className="flex justify-between items-start pointer-events-auto">
        <div className="bg-black/80 p-4 border border-gray-600 text-white">
          <h2 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">MISSION</h2>
          <p className="text-sm font-mono">コード解読 / 金庫開放 / 脱出</p>
        </div>

        <div className="bg-black/80 p-4 border border-gray-600 text-white min-w-[180px]">
          <h2 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">INVENTORY</h2>
          <div className="flex gap-4 min-h-[24px]">
            {game.inventory.length === 0 && <span className="text-xs text-gray-600 font-mono">EMPTY</span>}

            {game.inventory.includes(ItemType.CABLE) && (
              <div className="flex items-center gap-1 text-blue-300" title="電源ケーブル">
                <Plug size={16} />
                <span className="text-xs">ケーブル</span>
              </div>
            )}

            {game.inventory.includes(ItemType.DIAL) && (
              <div className="flex items-center gap-1 text-gray-300" title="金庫のダイヤル">
                <Disc size={16} />
                <span className="text-xs">ダイヤル</span>
              </div>
            )}

            {game.inventory.includes(ItemType.KEY) && (
              <div className="flex items-center gap-1 text-yellow-200" title="金庫の鍵">
                <Key size={16} />
                <span className="text-xs">金庫の鍵</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Center - Keypad */}
      {game.showKeypad && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-auto bg-black/60 backdrop-blur-sm">
          <div className="bg-black border border-gray-500 p-6 shadow-2xl w-80 transform transition-all scale-100">
            <div className="flex justify-between items-center mb-6 border-b border-gray-800 pb-4">
              <h3 className="text-white font-mono text-lg flex items-center gap-2">
                <Lock size={18} /> SECURITY
              </h3>
              <button onClick={() => game.setShowKeypad(false)} className="text-gray-500 hover:text-white">
                <XCircle size={24} />
              </button>
            </div>

            <div
              className={`bg-gray-900 p-4 mb-4 text-center font-mono text-3xl tracking-[0.5em] border ${
                error ? 'border-red-800 text-red-500' : 'border-gray-800 text-green-500'
              } h-16 flex items-center justify-center`}
            >
              {inputCode}
            </div>

            <div className="grid grid-cols-3 gap-2">
              {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => (
                <button
                  key={num}
                  onClick={() => handleKeypadPress(num.toString())}
                  className="h-14 bg-gray-900 hover:bg-gray-800 border border-gray-800 text-white font-mono text-xl transition-colors"
                >
                  {num}
                </button>
              ))}
              <button
                onClick={handleClear}
                className="h-14 bg-red-900/20 hover:bg-red-900/40 border border-red-900/30 text-red-400 font-bold text-xs"
              >
                CLR
              </button>
              <button
                onClick={() => handleKeypadPress('0')}
                className="h-14 bg-gray-900 hover:bg-gray-800 border border-gray-800 text-white font-mono text-xl"
              >
                0
              </button>
              <button
                onClick={handleSubmitCode}
                className="h-14 bg-green-900/20 hover:bg-green-900/40 border border-green-900/30 text-green-400 flex items-center justify-center"
              >
                <CheckCircle size={20} />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Bottom - Dialog */}
      <div className="flex justify-center pointer-events-auto min-h-[120px] pb-8">
        {(game.dialog || game.isLoadingRiddle) && (
          <div
            ref={dialogRef}
            className="bg-black/95 border border-gray-600 text-white p-6 w-full max-w-2xl animate-slide-up relative"
          >
            {game.isLoadingRiddle ? (
              <div className="flex items-center gap-3 h-16">
                <div className="w-2 h-2 bg-white animate-ping"></div>
                <p className="text-sm font-mono text-gray-300">DATA DOWNLOADING...</p>
              </div>
            ) : (
              <div className="flex flex-col">
                <p className="text-lg leading-relaxed font-sans mb-6">{game.dialog}</p>
                <button
                  onClick={() => game.setDialog(null)}
                  aria-label="テキストを閉じる"
                  className="self-end text-sm text-gray-500 hover:text-white border-b border-transparent hover:border-white transition-all"
                >
                  ▼
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
