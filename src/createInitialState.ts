// bloom-deps:
import { GameState, Color } from './types';
import { createInitialBoard } from './createInitialBoard';

export function createInitialState(): GameState {
  return {
    board: createInitialBoard(),
    activeColor: Color.RED,
    isCheck: false,
    isCheckmate: false,
    isStalemate: false,
    gameOver: false,
    selectedPosition: null,
    legalMovesForSelected: [],
    generalInCheckPosition: null,
  };
}