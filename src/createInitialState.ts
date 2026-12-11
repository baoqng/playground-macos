// bloom-deps:
import { createInitialBoard } from './createInitialBoard';
import { GameState } from './types';

export function createInitialState(): GameState {
  return {
    board: createInitialBoard(),
    activeColor: 'red',
    gameOver: false,
    winner: null,
    inCheck: false,
    statusMessage: "Red's turn",
  };
}