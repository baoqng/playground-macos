// bloom-deps:
import { BoardState, Piece } from '../types';

export function createInitialBoard(): BoardState {
  const board: (Piece | null)[][] = [];

  for (let row = 0; row < 8; row++) {
    board[row] = new Array(8).fill(null);
  }

  // White back rank (row 0)
  const backRankTypes: Piece['type'][] = ['rook', 'knight', 'bishop', 'queen', 'king', 'bishop', 'knight', 'rook'];
  for (let col = 0; col < 8; col++) {
    board[0][col] = { type: backRankTypes[col], color: 'white' };
  }

  // White pawns (row 1)
  for (let col = 0; col < 8; col++) {
    board[1][col] = { type: 'pawn', color: 'white' };
  }

  // Rows 2-5 remain null (already set)

  // Black pawns (row 6)
  for (let col = 0; col < 8; col++) {
    board[6][col] = { type: 'pawn', color: 'black' };
  }

  // Black back rank (row 7)
  for (let col = 0; col < 8; col++) {
    board[7][col] = { type: backRankTypes[col], color: 'black' };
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
    halfMoveClock: 0,
    fullMoveNumber: 1,
  };
}