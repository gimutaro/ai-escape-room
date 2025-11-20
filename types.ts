
export enum GameState {
  MENU = 'MENU',
  PLAYING = 'PLAYING',
  WON = 'WON'
}

export enum ItemType {
  KEY = 'KEY',
  CABLE = 'CABLE',
  DIAL = 'DIAL',
  NONE = 'NONE'
}

export interface RiddleResponse {
  riddle: string;
  hint: string;
}

export interface GameContextType {
  gameState: GameState;
  setGameState: (state: GameState) => void;
  inventory: ItemType[];
  addToInventory: (item: ItemType) => void;
  secretCode: string;
  dialog: string | null;
  setDialog: (text: string | null) => void;
  isSafeOpen: boolean;
  openSafe: () => void;
  showKeypad: boolean;
  setShowKeypad: (show: boolean) => void;
  riddle: string | null;
  setRiddle: (riddle: string | null) => void;
  isLoadingRiddle: boolean;
  setIsLoadingRiddle: (loading: boolean) => void;
  triggerRiddle: () => void;
  resetGame: () => void;
  isComputerPowered: boolean;
  setComputerPowered: (powered: boolean) => void;
}
