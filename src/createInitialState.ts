// bloom-deps:
import { GameState } from './types';

export function createInitialState(): GameState {
  const board = Array.from({ length: 8 }, () => Array(8).fill(null));

  const backRank = ['rook', 'knight', 'bishop', 'queen', 'king', 'bishop', 'knight', 'rook'] as const;

  for (let col = 0; col < 8; col++) {
    board[0][col] = { color: 'black', type: backRank[col] };
  }

  for (let col = 0; col < 8; col++) {
    board[1][col] = { color: 'black', type: 'pawn' };
  }

  for (let row = 2; row <= 5; row++) {
    for (let col = 0; col < 8; col++) {
      board[row][col] = null;
    }
  }

  for (let col = 0; col < 8; col++) {
    board[6][col] = { color: 'white', type: 'pawn' };
  }

  for (let col = 0; col < 8; col++) {
    board[7][col] = { color: 'white', type: backRank[col] };
  }

  return {
    board,
    activeColor: 'white',
    castlingRights: {
      whiteKingside: true,
      whiteQueenside: true,
      blackKingside: true,
      blackQueenside: true,
    },
    enPassantTarget: null,
    status: 'active',
    selectedPosition: null,
    legalMovesForSelected: [],
  };
}