// bloom-deps:
import { Color, PieceType } from './types';
import type { Piece, Position } from './types';

export function findKingPosition(board: (Piece | null)[][], color: Color): Position {
  if (!Array.isArray(board)) {
    throw new TypeError('board must be a 2D array');
  }
  for (let row = 0; row < board.length; row++) {
    const boardRow = board[row];
    if (!Array.isArray(boardRow)) continue;
    for (let col = 0; col < boardRow.length; col++) {
      const piece = boardRow[col];
      if (
        piece !== null &&
        piece !== undefined &&
        typeof piece === 'object' &&
        piece.type === PieceType.King &&
        piece.color === color
      ) {
        return { row, col };
      }
    }
  }
  throw new Error(`King not found for color: ${color}`);
}

function isInBounds(row: number, col: number): boolean {
  return row >= 0 && row < 8 && col >= 0 && col < 8;
}

function getPiece(board: (Piece | null)[][], row: number, col: number): Piece | null {
  if (!isInBounds(row, col)) return null;
  const boardRow = board[row];
  if (!Array.isArray(boardRow)) return null;
  const piece = boardRow[col];
  if (piece === undefined) return null;
  return piece;
}

export function isSquareAttacked(
  board: (Piece | null)[][],
  pos: Position,
  byColor: Color
): boolean {
  if (!Array.isArray(board)) {
    throw new TypeError('board must be a 2D array');
  }
  if (pos === null || pos === undefined || typeof pos !== 'object') {
    throw new TypeError('pos must be a Position object');
  }
  if (byColor !== Color.White && byColor !== Color.Black) {
    throw new TypeError('byColor must be a valid Color');
  }

  const { row, col } = pos;

  // Check pawn attacks
  // CONVENTION: row 0 = rank 8 (Black back rank), row 7 = rank 1 (White back rank)
  // White pawns move from row 6 toward row 0 (decreasing row), attack diagonally upward (row - 1)
  // Black pawns move from row 1 toward row 7 (increasing row), attack diagonally downward (row + 1)
  // A white pawn at (row+1, col±1) attacks (row, col) => check row+1 for white pawn attackers
  // A black pawn at (row-1, col±1) attacks (row, col) => check row-1 for black pawn attackers
  if (byColor === Color.White) {
    // White pawns attack upward (toward lower row numbers), so a white pawn at row+1 attacks row
    const pawnAttackRow = row + 1;
    for (const pawnCol of [col - 1, col + 1]) {
      if (isInBounds(pawnAttackRow, pawnCol)) {
        const piece = getPiece(board, pawnAttackRow, pawnCol);
        if (
          piece !== null &&
          piece !== undefined &&
          typeof piece === 'object' &&
          piece.type === PieceType.Pawn &&
          piece.color === Color.White
        ) {
          return true;
        }
      }
    }
  } else {
    // Black pawns attack downward (toward higher row numbers), so a black pawn at row-1 attacks row
    const pawnAttackRow = row - 1;
    for (const pawnCol of [col - 1, col + 1]) {
      if (isInBounds(pawnAttackRow, pawnCol)) {
        const piece = getPiece(board, pawnAttackRow, pawnCol);
        if (
          piece !== null &&
          piece !== undefined &&
          typeof piece === 'object' &&
          piece.type === PieceType.Pawn &&
          piece.color === Color.Black
        ) {
          return true;
        }
      }
    }
  }

  // Check knight attacks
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
      const piece = getPiece(board, r, c);
      if (
        piece !== null &&
        piece !== undefined &&
        typeof piece === 'object' &&
        piece.type === PieceType.Knight &&
        piece.color === byColor
      ) {
        return true;
      }
    }
  }

  // Check rook/queen attacks (straight lines)
  const straightDirs = [
    [-1, 0], [1, 0], [0, -1], [0, 1],
  ];
  for (const [dr, dc] of straightDirs) {
    let r = row + dr;
    let c = col + dc;
    while (isInBounds(r, c)) {
      const piece = getPiece(board, r, c);
      if (piece !== null && piece !== undefined && typeof piece === 'object') {
        if (piece.color === byColor) {
          if (piece.type === PieceType.Rook || piece.type === PieceType.Queen) {
            return true;
          }
        }
        break;
      }
      r += dr;
      c += dc;
    }
  }

  // Check bishop/queen attacks (diagonal lines)
  const diagDirs = [
    [-1, -1], [-1, 1], [1, -1], [1, 1],
  ];
  for (const [dr, dc] of diagDirs) {
    let r = row + dr;
    let c = col + dc;
    while (isInBounds(r, c)) {
      const piece = getPiece(board, r, c);
      if (piece !== null && piece !== undefined && typeof piece === 'object') {
        if (piece.color === byColor) {
          if (piece.type === PieceType.Bishop || piece.type === PieceType.Queen) {
            return true;
          }
        }
        break;
      }
      r += dr;
      c += dc;
    }
  }

  // Check king attacks
  const kingMoves = [
    [-1, -1], [-1, 0], [-1, 1],
    [0, -1],           [0, 1],
    [1, -1],  [1, 0],  [1, 1],
  ];
  for (const [dr, dc] of kingMoves) {
    const r = row + dr;
    const c = col + dc;
    if (isInBounds(r, c)) {
      const piece = getPiece(board, r, c);
      if (
        piece !== null &&
        piece !== undefined &&
        typeof piece === 'object' &&
        piece.type === PieceType.King &&
        piece.color === byColor
      ) {
        return true;
      }
    }
  }

  return false;
}

export function isKingInCheck(board: (Piece | null)[][], color: Color): boolean {
  if (!Array.isArray(board)) {
    throw new TypeError('board must be a 2D array');
  }
  if (color !== Color.White && color !== Color.Black) {
    throw new TypeError('color must be a valid Color');
  }

  const kingPos = findKingPosition(board, color);
  const byColor = color === Color.White ? Color.Black : Color.White;
  return isSquareAttacked(board, kingPos, byColor);
}