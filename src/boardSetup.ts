// bloom-deps:
import { Board, Color, Piece, PieceType, Square } from './types';

export function createEmptyBoard(): Board {
  const board: Board = [];
  for (let row = 0; row < 8; row++) {
    board[row] = [];
    for (let col = 0; col < 8; col++) {
      board[row][col] = null;
    }
  }
  return board;
}

export function createInitialBoard(): Board {
  const board = createEmptyBoard();

  // Row 0: Black back rank (rank 8 in chess notation)
  const backRankOrder: PieceType[] = [
    PieceType.Rook,
    PieceType.Knight,
    PieceType.Bishop,
    PieceType.Queen,
    PieceType.King,
    PieceType.Bishop,
    PieceType.Knight,
    PieceType.Rook,
  ];

  for (let col = 0; col < 8; col++) {
    board[0][col] = {
      type: backRankOrder[col],
      color: Color.Black,
      hasMoved: false,
    } as Piece;
  }

  // Row 1: Black pawns
  for (let col = 0; col < 8; col++) {
    board[1][col] = {
      type: PieceType.Pawn,
      color: Color.Black,
      hasMoved: false,
    } as Piece;
  }

  // Rows 2-5: empty (already null from createEmptyBoard)

  // Row 6: White pawns
  for (let col = 0; col < 8; col++) {
    board[6][col] = {
      type: PieceType.Pawn,
      color: Color.White,
      hasMoved: false,
    } as Piece;
  }

  // Row 7: White back rank (rank 1 in chess notation)
  for (let col = 0; col < 8; col++) {
    board[7][col] = {
      type: backRankOrder[col],
      color: Color.White,
      hasMoved: false,
    } as Piece;
  }

  return board;
}

export function cloneBoard(board: Board): Board {
  if (!Array.isArray(board)) {
    throw new TypeError('cloneBoard: board must be an array');
  }

  const cloned: Board = [];
  for (let row = 0; row < board.length; row++) {
    if (!Array.isArray(board[row])) {
      throw new TypeError(`cloneBoard: board[${row}] must be an array`);
    }
    cloned[row] = [];
    for (let col = 0; col < board[row].length; col++) {
      const square: Square = board[row][col];
      if (square === null || square === undefined) {
        cloned[row][col] = null;
      } else {
        cloned[row][col] = {
          type: square.type,
          color: square.color,
          hasMoved: square.hasMoved,
        } as Piece;
      }
    }
  }
  return cloned;
}