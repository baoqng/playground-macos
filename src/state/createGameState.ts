// bloom-deps:
import { GameState } from '../types';
import { createInitialBoard } from '../board/createInitialBoard';

export function createGameState(): GameState {
  return {
    board: createInitialBoard(),
    currentTurn: 'white',
    castlingRights: {
      whiteKingside: true,
      whiteQueenside: true,
      blackKingside: true,
      blackQueenside: true,
    },
    lastMove: null,
    status: 'playing',
  };
}