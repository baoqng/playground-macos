// bloom-deps:
import { GameState } from '../types';
import { createInitialBoard } from './createInitialBoard';

export function createInitialGameState(): GameState {
  return {
    board: createInitialBoard(),
    turn: 'white',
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