import React, { useState } from 'react';
import { useCursor } from '@react-three/drei';
import { GameContextType, ItemType, GameState } from '../types';

const Interactable = ({
  position,
  rotation,
  scale,
  onClick,
  children,
  game,
  active = true,
}: {
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: [number, number, number];
  onClick: () => void;
  children: React.ReactNode;
  game: GameContextType;
  active?: boolean;
}) => {
  const [hovered, setHover] = useState(false);
  const isPlaying = game.gameState === GameState.PLAYING;

  useCursor(hovered && isPlaying && active);

  return (
    <group
      position={position}
      rotation={rotation}
      scale={scale}
      onClick={(e) => {
        e.stopPropagation();
        if (isPlaying && active) onClick();
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHover(true);
      }}
      onPointerOut={(e) => {
        e.stopPropagation();
        setHover(false);
      }}
    >
      {children}
    </group>
  );
};

const RoomEnvironment = () => (
  <group>
    {/* Floor */}
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
      <planeGeometry args={[14, 14]} />
      <meshStandardMaterial color="#2c3e50" roughness={0.8} />
    </mesh>

    {/* Skirting Boards (巾木) */}
    <mesh position={[0, 0.25, -6.9]}>
      <boxGeometry args={[14, 0.5, 0.1]} />
      <meshStandardMaterial color="#1a252f" />
    </mesh>
    <mesh position={[-6.9, 0.25, 0]} rotation={[0, Math.PI / 2, 0]}>
      <boxGeometry args={[14, 0.5, 0.1]} />
      <meshStandardMaterial color="#1a252f" />
    </mesh>
    <mesh position={[6.9, 0.25, 0]} rotation={[0, Math.PI / 2, 0]}>
      <boxGeometry args={[14, 0.5, 0.1]} />
      <meshStandardMaterial color="#1a252f" />
    </mesh>
    <mesh position={[0, 0.25, 6.9]}>
      <boxGeometry args={[14, 0.5, 0.1]} />
      <meshStandardMaterial color="#1a252f" />
    </mesh>

    {/* Walls */}
    <mesh position={[0, 5, -7]} receiveShadow>
      <planeGeometry args={[14, 10]} />
      <meshStandardMaterial color="#95a5a6" />
    </mesh>
    <mesh rotation={[0, Math.PI / 2, 0]} position={[-7, 5, 0]} receiveShadow>
      <planeGeometry args={[14, 10]} />
      <meshStandardMaterial color="#95a5a6" />
    </mesh>
    <mesh rotation={[0, -Math.PI / 2, 0]} position={[7, 5, 0]} receiveShadow>
      <planeGeometry args={[14, 10]} />
      <meshStandardMaterial color="#95a5a6" />
    </mesh>
    <mesh rotation={[0, Math.PI, 0]} position={[0, 5, 7]} receiveShadow>
      <planeGeometry args={[14, 10]} />
      <meshStandardMaterial color="#95a5a6" />
    </mesh>

    {/* Rug */}
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]} receiveShadow>
      <circleGeometry args={[3.5, 64]} />
      <meshStandardMaterial color="#34495e" roughness={1} />
    </mesh>
  </group>
);

const FloorClutter = ({ game }: { game: GameContextType }) => {
  const handleClick = () => {
    if (game.dialog || game.isLoadingRiddle) {
      game.setDialog(null);
      game.setIsLoadingRiddle(false);
    }
    game.setDialog(
      '古いボードゲームの箱だ。中には古いマニュアルやメモが詰まっている。役に立ちそうなものはなさそうだ。'
    );
  };

  return (
    <Interactable position={[5, 0, 5]} rotation={[0, 0.5, 0]} game={game} onClick={handleClick}>
      <mesh position={[0, 0.3, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.8, 0.6, 0.8]} />
        <meshStandardMaterial color="#d35400" />
      </mesh>
      <group position={[0.2, 0.6, 0.1]} rotation={[0, 0.2, 0]}>
        <mesh position={[0, 0.25, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.6, 0.5, 0.6]} />
          <meshStandardMaterial color="#e67e22" />
        </mesh>
      </group>
    </Interactable>
  );
};

const DeskClutter = () => (
  <group position={[-3, 1.5, -2]} rotation={[0, 0.5, 0]}>
    <mesh position={[0.8, 0.05, -0.4]} castShadow>
      <cylinderGeometry args={[0.06, 0.06, 0.15]} />
      <meshStandardMaterial color="#ecf0f1" />
    </mesh>
    <mesh position={[0.8, 0.05, -0.4]} castShadow>
      <torusGeometry args={[0.04, 0.01, 8, 16]} />
      <meshStandardMaterial color="#ecf0f1" />
    </mesh>

    <mesh position={[-0.8, 0.02, 0.3]} rotation={[0, 0.2, 0]}>
      <boxGeometry args={[0.4, 0.04, 0.6]} />
      <meshStandardMaterial color="#bdc3c7" />
    </mesh>
  </group>
);

const ComputerDesk = ({ game, onClick }: { game: GameContextType; onClick: () => void }) => {
  const isPowered = game.isComputerPowered;

  return (
    <group position={[-3, 0, -2]} rotation={[0, 0.5, 0]}>
      <group>
        <mesh position={[-1.1, 0.7, -0.5]} castShadow>
          <boxGeometry args={[0.1, 1.4, 0.1]} />
          <meshStandardMaterial color="#111" />
        </mesh>
        <mesh position={[1.1, 0.7, -0.5]} castShadow>
          <boxGeometry args={[0.1, 1.4, 0.1]} />
          <meshStandardMaterial color="#111" />
        </mesh>
        <mesh position={[-1.1, 0.7, 0.5]} castShadow>
          <boxGeometry args={[0.1, 1.4, 0.1]} />
          <meshStandardMaterial color="#111" />
        </mesh>
        <mesh position={[1.1, 0.7, 0.5]} castShadow>
          <boxGeometry args={[0.1, 1.4, 0.1]} />
          <meshStandardMaterial color="#111" />
        </mesh>
        <mesh position={[0, 1.45, 0]} castShadow receiveShadow>
          <boxGeometry args={[2.6, 0.1, 1.4]} />
          <meshStandardMaterial color="#2c3e50" roughness={0.2} />
        </mesh>
      </group>

      <Interactable position={[0, 1.5, 0]} onClick={onClick} game={game}>
        <mesh position={[0, 0.1, -0.3]} castShadow>
          <boxGeometry args={[0.3, 0.2, 0.2]} />
          <meshStandardMaterial color="#111" />
        </mesh>
        <mesh position={[0, 0.4, -0.3]} castShadow>
          <boxGeometry args={[0.1, 0.6, 0.1]} />
          <meshStandardMaterial color="#111" />
        </mesh>
        <mesh position={[0, 0.8, -0.2]} rotation={[-0.1, 0, 0]} castShadow>
          <boxGeometry args={[1.2, 0.8, 0.1]} />
          <meshStandardMaterial color="#000" />
        </mesh>
        <mesh position={[0, 0.8, -0.14]} rotation={[-0.1, 0, 0]}>
          <planeGeometry args={[1.1, 0.7]} />
          <meshBasicMaterial color={isPowered ? '#00ffff' : '#111'} />
        </mesh>
        <mesh position={[0, 0.05, 0.2]} rotation={[0.1, 0, 0]}>
          <boxGeometry args={[0.8, 0.05, 0.3]} />
          <meshStandardMaterial color="#333" />
        </mesh>
        <mesh position={[0, 0.08, 0.2]} rotation={[0.1, 0, 0]}>
          <planeGeometry args={[0.7, 0.2]} />
          <meshStandardMaterial color="#555" />
        </mesh>
        <mesh position={[0.7, 0.05, 0.2]} rotation={[0, -0.2, 0]}>
          <boxGeometry args={[0.12, 0.06, 0.2]} />
          <meshStandardMaterial color="#333" />
        </mesh>
        {isPowered && (
          <mesh position={[0, -0.8, -0.5]}>
            <cylinderGeometry args={[0.02, 0.02, 1.5]} />
            <meshStandardMaterial color="#333" />
          </mesh>
        )}
      </Interactable>

      {isPowered && (
        <mesh position={[0, 2.4, 0]}>
          <sphereGeometry args={[0.2, 16, 16]} />
          <meshStandardMaterial emissive="#00ffff" emissiveIntensity={1.5} color="#001010" />
        </mesh>
      )}
    </group>
  );
};

const Safe = ({ game, onClick }: { game: GameContextType; onClick: () => void }) => {
  const isOpen = game.isSafeOpen;
  const hasDial = game.inventory.includes(ItemType.DIAL);

  return (
    <group position={[3.5, 0, -2]} rotation={[0, -0.5, 0]}>
      <mesh position={[0, 0.5, 0]} castShadow>
        <boxGeometry args={[1.2, 1, 1.2]} />
        <meshStandardMaterial color="#34495e" />
      </mesh>

      <Interactable position={[0, 1.5, 0]} onClick={onClick} game={game}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[1.0, 1.0, 1.0]} />
          <meshStandardMaterial color="#7f8c8d" metalness={0.7} roughness={0.3} />
        </mesh>

        <group position={[0, 0, 0.51]}>
          <mesh
            position={[isOpen ? 0.4 : 0, 0, isOpen ? 0.4 : 0]}
            rotation={[0, isOpen ? 2 : 0, 0]}
          >
            <boxGeometry args={[0.9, 0.9, 0.1]} />
            <meshStandardMaterial color="#95a5a6" metalness={0.6} />

            {(hasDial || isOpen) && (
              <mesh position={[0, 0.1, 0.08]} rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[0.15, 0.15, 0.1, 32]} />
                <meshStandardMaterial color="#2c3e50" metalness={0.8} />
              </mesh>
            )}
            {!hasDial && !isOpen && (
              <mesh position={[0, 0.1, 0.06]} rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[0.05, 0.05, 0.05, 16]} />
                <meshStandardMaterial color="#000" />
              </mesh>
            )}

            <mesh position={[-0.25, -0.1, 0.08]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.02, 0.02, 0.2, 8]} />
              <meshStandardMaterial color="#ecf0f1" metalness={0.9} />
            </mesh>
          </mesh>
        </group>

        {isOpen && (
          <mesh position={[0, 0, 0.49]}>
            <planeGeometry args={[0.8, 0.8]} />
            <meshBasicMaterial color="#000000" />
          </mesh>
        )}
      </Interactable>
    </group>
  );
};

const Door = ({ game, onClick }: { game: GameContextType; onClick: () => void }) => (
  <Interactable position={[0, 2.5, -6.9]} onClick={onClick} game={game}>
    <mesh position={[0, 0, 0]} receiveShadow>
      <boxGeometry args={[3.4, 5, 0.2]} />
      <meshStandardMaterial color="#2c3e50" />
    </mesh>
    <mesh position={[0, 0, 0.1]} receiveShadow>
      <boxGeometry args={[3, 4.8, 0.1]} />
      <meshStandardMaterial color="#34495e" />
    </mesh>
    <mesh position={[1.2, 0, 0.2]}>
      <sphereGeometry args={[0.12]} />
      <meshStandardMaterial color="#f1c40f" metalness={0.8} />
    </mesh>
    <mesh position={[0, 2.8, 0.2]}>
      <boxGeometry args={[1.2, 0.4, 0.2]} />
      <meshStandardMaterial color="#27ae60" />
    </mesh>
    <mesh position={[0, 2.8, 0.31]}>
      <planeGeometry args={[1.1, 0.3]} />
      <meshBasicMaterial color="#2ecc71" toneMapped={false} />
    </mesh>
    <pointLight position={[0, 2.8, 0.5]} color="#2ecc71" intensity={3} distance={5} />
  </Interactable>
);

const TrashCan = ({ game }: { game: GameContextType }) => {
  const hasDial = game.inventory.includes(ItemType.DIAL);

  const handleClick = () => {
    if (game.dialog || game.isLoadingRiddle) {
      game.setDialog(null);
      game.setIsLoadingRiddle(false);
    }

    if (hasDial) {
      game.setDialog('ゴミ箱の中は空っぽだ。');
    } else {
      game.addToInventory(ItemType.DIAL);
      game.setDialog('ゴミ箱の底に「金庫のダイヤル」が落ちているのを見つけた！');
    }
  };

  return (
    <Interactable position={[-4.5, 0.5, -2]} onClick={handleClick} game={game}>
      <mesh position={[0, 0, 0]}>
        <cylinderGeometry args={[0.3, 0.25, 1, 16]} />
        <meshStandardMaterial color="#7f8c8d" metalness={0.5} />
      </mesh>
      <mesh position={[0, 0.51, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.25, 0.3, 16]} />
        <meshStandardMaterial color="#95a5a6" />
      </mesh>
      <mesh position={[0, 0.4, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.25]} />
        <meshBasicMaterial color="#000" />
      </mesh>
    </Interactable>
  );
};

const Bookshelf = ({ game }: { game: GameContextType }) => {
  const handleClick = () => {
    if (game.dialog || game.isLoadingRiddle) {
      game.setDialog(null);
      game.setIsLoadingRiddle(false);
    }
    game.setDialog('古いAI研究の論文集。「コードは常に答えの中に隠されている...」と走り書きがある。');
  };

  return (
    <Interactable
      position={[6, 1.5, 0]}
      rotation={[0, -Math.PI / 2, 0]}
      onClick={handleClick}
      game={game}
    >
      <mesh position={[0, 0, 0]} castShadow>
        <boxGeometry args={[3, 3, 0.5]} />
        <meshStandardMaterial color="#5d4037" />
      </mesh>
      <mesh position={[0, 0.5, 0.2]}>
        <boxGeometry args={[2.8, 0.05, 0.4]} />
        <meshStandardMaterial color="#3e2723" />
      </mesh>
      <mesh position={[0, -0.5, 0.2]}>
        <boxGeometry args={[2.8, 0.05, 0.4]} />
        <meshStandardMaterial color="#3e2723" />
      </mesh>

      <mesh position={[-1, 0.8, 0.2]}>
        <boxGeometry args={[0.1, 0.5, 0.3]} />
        <meshStandardMaterial color="#c0392b" />
      </mesh>
      <mesh position={[-0.85, 0.8, 0.2]}>
        <boxGeometry args={[0.12, 0.55, 0.3]} />
        <meshStandardMaterial color="#2980b9" />
      </mesh>
      <mesh position={[-0.7, 0.8, 0.2]} rotation={[0, 0, 0.1]}>
        <boxGeometry args={[0.1, 0.5, 0.3]} />
        <meshStandardMaterial color="#27ae60" />
      </mesh>

      <mesh position={[0.5, -0.2, 0.2]}>
        <boxGeometry args={[0.15, 0.5, 0.3]} />
        <meshStandardMaterial color="#f1c40f" />
      </mesh>
      <mesh position={[0.7, -0.2, 0.2]}>
        <boxGeometry args={[0.1, 0.45, 0.3]} />
        <meshStandardMaterial color="#8e44ad" />
      </mesh>
    </Interactable>
  );
};

const Plant = ({ game }: { game: GameContextType }) => {
  const hasCable = game.inventory.includes(ItemType.CABLE);

  const handleClick = () => {
    if (game.dialog || game.isLoadingRiddle) {
      game.setDialog(null);
      game.setIsLoadingRiddle(false);
    }

    if (hasCable) {
      game.setDialog('ただの観葉植物だ。特に変わったところはない。');
    } else {
      game.addToInventory(ItemType.CABLE);
      game.setDialog('植物を動かしてみると、裏に「電源ケーブル」が落ちていた！');
    }
  };

  return (
    <Interactable position={[-6, 0, 6]} rotation={[0, -0.8, 0]} onClick={handleClick} game={game}>
      <mesh position={[0, 0.6, 0]}>
        <cylinderGeometry args={[0.4, 0.3, 1.2, 16]} />
        <meshStandardMaterial color="#ecf0f1" />
      </mesh>
      <mesh position={[0, 2, 0]}>
        <dodecahedronGeometry args={[0.8]} />
        <meshStandardMaterial color="#2ecc71" />
      </mesh>
      <mesh position={[0.5, 1.5, 0.5]} scale={0.6}>
        <dodecahedronGeometry args={[0.8]} />
        <meshStandardMaterial color="#27ae60" />
      </mesh>
    </Interactable>
  );
};

export const World = ({ game }: { game: GameContextType }) => {
  const handleComputerClick = () => {
    if (game.dialog || game.isLoadingRiddle) {
      game.setDialog(null);
      game.setIsLoadingRiddle(false);
    }

    if (game.isComputerPowered) {
      game.triggerRiddle();
    } else if (game.inventory.includes(ItemType.CABLE)) {
      game.setComputerPowered(true);
      game.setDialog('電源ケーブルを接続した。システムが起動する...');
    } else {
      game.setDialog('画面は真っ暗だ。電源が入っていないようだ。\nどこかにケーブルがないだろうか？');
    }
  };

  const handleSafeClick = () => {
    if (game.dialog || game.isLoadingRiddle) {
      game.setDialog(null);
      game.setIsLoadingRiddle(false);
    }

    if (game.isSafeOpen) {
      game.setDialog('金庫は空だ。鍵はもう手に入れた。');
    } else if (game.inventory.includes(ItemType.DIAL)) {
      game.setShowKeypad(true);
    } else {
      game.setDialog('金庫のダイヤルが外れていて回せない。\n部品が欠けているようだ。');
    }
  };

  const handleDoorClick = () => {
    if (game.dialog || game.isLoadingRiddle) {
      game.setDialog(null);
      game.setIsLoadingRiddle(false);
    }
    if (game.inventory.includes(ItemType.KEY)) {
      game.setGameState(GameState.WON);
    } else {
      game.setDialog('ドアはロックされている。「出口の鍵」が必要だ。');
    }
  };

  return (
    <group>
      <fog attach="fog" args={['#1a202c', 5, 25]} />

      <ambientLight intensity={1.5} />
      <hemisphereLight color="#ffffff" groundColor="#444444" intensity={1.0} />
      <pointLight position={[0, 8, 0]} intensity={2.5} castShadow />

      <RoomEnvironment />

      <ComputerDesk game={game} onClick={handleComputerClick} />
      <DeskClutter />

      <Safe game={game} onClick={handleSafeClick} />
      <Door game={game} onClick={handleDoorClick} />

      <TrashCan game={game} />
      <Bookshelf game={game} />
      <Plant game={game} />
      <FloorClutter game={game} />
    </group>
  );
};
