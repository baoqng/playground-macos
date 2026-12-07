// bloom-deps:
import { BoardState, Square, Color, PieceType, Piece } from '../types';
import { isInBounds } from '../utils/isInBounds';

export function isSquareAttacked(board: BoardState, square: Square, byColor: Color): boolean {
  // Validate inputs
  if (square.row < 0 || square.row > 7 || square.col < 0 || square.col > 7) {
    throw new Error(`Square out of bounds: row=${square.row}, col=${square.col}`);
  }

  if (byColor !== Color.White && byColor !== Color.Black) {
    throw new Error(`Invalid color: ${byColor}`);
  }

  if (!Array.isArray(board.board) || board.board.length !== 8) {
    throw new Error('board.board must be an 8x8 2D array');
  }

  for (let r = 0; r < 8; r++) {
    if (!Array.isArray(board.board[r]) || board.board[r].length !== 8) {
      throw new Error('board.board must be an 8x8 2D array');
    }
    for (let c = 0; c < 8; c++) {
      const cell = board.board[r][c];
      if (cell !== null && (typeof cell !== 'object' || !('type' in cell) || !('color' in cell))) {
        throw new Error('board.board contains invalid elements');
      }
    }
  }

  const { row, col } = square;

  // Check if attacked by a pawn
  // White pawns attack diagonally upward (toward row 0), so they attack from row+1 downward to row
  // If byColor is White, white pawns are at row+1 attacking diagonally up to this square
  // If byColor is Black, black pawns are at row-1 attacking diagonally down to this square
  if (byColor === Color.White) {
    // White pawns attack upward: a white pawn at (row+1, col-1) or (row+1, col+1) attacks (row, col)
    const pawnRow = row + 1;
    for (const pawnCol of [col - 1, col + 1]) {
      if (isInBounds(pawnRow, pawnCol)) {
        const piece = board.board[pawnRow][pawnCol];
        if (piece !== null && piece.color === Color.White && piece.type === PieceType.Pawn) {
          return true;
        }
      }
    }
  } else {
    // Black pawns attack downward: a black pawn at (row-1, col-1) or (row-1, col+1) attacks (row, col)
    const pawnRow = row - 1;
    for (const pawnCol of [col - 1, col + 1]) {
      if (isInBounds(pawnRow, pawnCol)) {
        const piece = board.board[pawnRow][pawnCol];
        if (piece !== null && piece.color === Color.Black && piece.type === PieceType.Pawn) {
          return true;
        }
      }
    }
  }

  // Check if attacked by a knight
  const knightMoves = [
    [-2, -1], [-2, 1],
    [-1, -2], [-1, 2],
    [1, -2],  [1, 2],
    [2, -1],  [2, 1],
  ];

  for (const [dr, dc] of knightMoves) {
    const r = row + dr;
    const c = col + dc;
    if (isInBounds(r, c)) {
      const piece = board.board[r][c];
      if (piece !== null && piece.color === byColor && piece.type === PieceType.Knight) {
        return true;
      }
    }
  }

  // Check sliding pieces: rook/queen (straight lines) and bishop/queen (diagonals)
  const straightDirections = [[-1, 0], [1, 0], [0, -1], [0, 1]];
  for (const [dr, dc] of straightDirections) {
    let r = row + dr;
    let c = col + dc;
    while (isInBounds(r, c)) {
      const piece = board.board[r][c];
      if (piece !== null) {
        if (piece.color === byColor && (piece.type === PieceType.Rook || piece.type === PieceType.Queen)) {
          return true;
        }
        break; // Blocked by any piece
      }
      r += dr;
      c += dc;
    }
  }

  const diagonalDirections = [[-1, -1], [-1, 1], [1, -1], [1, 1]];
  for (const [dr, dc] of diagonalDirections) {
    let r = row + dr;
    let c = col + dc;
    while (isInBounds(r, c)) {
      const piece = board.board[r][c];
      if (piece !== null) {
        if (piece.color === byColor && (piece.type === PieceType.Bishop || piece.type === PieceType.Queen)) {
          return true;
        }
        break; // Blocked by any piece
      }
      r += dr;
      c += dc;
    }
  }

  // Check if attacked by a king
  const kingMoves = [
    [-1, -1], [-1, 0], [-1, 1],
    [0, -1],           [0, 1],
    [1, -1],  [1, 0],  [1, 1],
  ];

  for (const [dr, dc] of kingMoves) {
    const r = row + dr;
    const c = col + dc;
    if (isInBounds(r, c)) {
      const piece = board.board[r][c];
      if (piece !== null && piece.color === byColor && piece.type === PieceType.King) {
        return true;
      }
    }
  }

  return false;
}