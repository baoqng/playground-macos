// bloom-deps:
import { GameState } from './types';
import { createInitialBoard } from './createInitialBoard';

export function createInitialGameState(): GameState {
  return {
    board: createInitialBoard(),
    activeColor: 'red',
    isCheck: false,
    isCheckmate: false,
    isStalemate: false,
    checkedGeneralPos: null,
    gameOver: false,
  };
}