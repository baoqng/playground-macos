// bloom-deps:
import { GameState } from '../types';
import { createInitialBoard } from './createInitialBoard';

export function createInitialGameState(): GameState {
  return {
    board: createInitialBoard(),
    currentTurn: 'white',
    castlingRights: {
      whiteKingside: true,
      whiteQueenside: true,
      blackKingside: true,
      blackQueenside: true,
    },
    enPassantTarget: null,
    status: 'playing',
  };
}