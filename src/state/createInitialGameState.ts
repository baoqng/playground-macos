// bloom-deps:
import { GameState } from '../types';
import { createInitialBoard } from '../board/createInitialBoard';

export function createInitialGameState(): GameState {
  try {
    const board = createInitialBoard();

    if (!board || !Array.isArray(board) || board.length !== 8) {
      throw new Error('createInitialBoard() returned a malformed board');
    }

    for (let i = 0; i < board.length; i++) {
      if (!Array.isArray(board[i]) || board[i].length !== 8) {
        throw new Error(`createInitialBoard() returned a malformed board: row ${i} is invalid`);
      }
    }

    const gameState: GameState = {
      board,
      currentTurn: 'white',
      enPassantTarget: null,
      castlingRights: {
        white: { kingSide: true, queenSide: true },
        black: { kingSide: true, queenSide: true },
      },
      gameOver: false,
      result: null,
    };

    return gameState;
  } catch (error) {
    if (error instanceof Error) {
      throw new Error(`createInitialGameState failed: ${error.message}`);
    }
    throw new Error('createInitialGameState failed due to an unknown error');
  }
}