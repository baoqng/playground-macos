// bloom-deps:
import { GameState } from './types';
import { createInitialBoard } from './createInitialBoard';

export function createInitialGameState(): GameState {
  return {
    board: createInitialBoard(),
    activeColor: 'red',
    isCheck: false,
    checkedGeneralPos: null,
    isCheckmate: false,
    isStalemate: false,
    gameOver: false,
    winner: null,
  };
}