// bloom-deps:
import { GameState, Color, GameStatus } from '../types';
import { createInitialBoard } from '../board/createInitialBoard';

export function createInitialGameState(): GameState {
  return {
    board: createInitialBoard(),
    currentTurn: Color.White,
    moveHistory: [],
    castlingRights: {
      whiteKingSide: true,
      whiteQueenSide: true,
      blackKingSide: true,
      blackQueenSide: true,
    },
    halfMoveClock: 0,
    status: GameStatus.Active,
  };
}