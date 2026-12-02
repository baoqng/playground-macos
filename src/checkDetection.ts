// bloom-deps:

import { Board, PieceColor, PieceType, Position, Square } from './types';
import { isInBounds, getPieceAt } from './board';

export function findKingPosition(board: Board, color: PieceColor): Position {
  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 8; col++) {
      const piece = getPieceAt(board, { row, col });
      if (piece && piece.type === PieceType.KING && piece.color === color) {
        return { row, col };
      }
    }
  }
  throw new Error(`King not found for color ${color}`);
}

export function isSquareAttacked(board: Board, pos: Position, byColor: PieceColor): boolean {
  const { row, col } = pos;

  // Check pawn attacks (special-cased, not via move generator)
  const pawnDirection = byColor === PieceColor.WHITE ? 1 : -1;
  const pawnAttackRow = row + pawnDirection;
  const pawnAttackCols = [col - 1, col + 1];
  for (const pawnCol of pawnAttackCols) {
    const pawnPos: Position = { row: pawnAttackRow, col: pawnCol };
    if (isInBounds(pawnPos)) {
      const piece = getPieceAt(board, pawnPos);
      if (piece && piece.type === PieceType.PAWN && piece.color === byColor) {
        return true;
      }
    }
  }

  // Check knight attacks
  const knightOffsets: Position[] = [
    { row: -2, col: -1 }, { row: -2, col: 1 },
    { row: -1, col: -2 }, { row: -1, col: 2 },
    { row: 1, col: -2 },  { row: 1, col: 2 },
    { row: 2, col: -1 },  { row: 2, col: 1 },
  ];
  for (const offset of knightOffsets) {
    const knightPos: Position = { row: row + offset.row, col: col + offset.col };
    if (isInBounds(knightPos)) {
      const piece = getPieceAt(board, knightPos);
      if (piece && piece.type === PieceType.KNIGHT && piece.color === byColor) {
        return true;
      }
    }
  }

  // Check sliding attacks: rook/queen (straight lines)
  const straightDirections: Position[] = [
    { row: -1, col: 0 }, { row: 1, col: 0 },
    { row: 0, col: -1 }, { row: 0, col: 1 },
  ];
  for (const dir of straightDirections) {
    let currentRow = row + dir.row;
    let currentCol = col + dir.col;
    while (isInBounds({ row: currentRow, col: currentCol })) {
      const piece = getPieceAt(board, { row: currentRow, col: currentCol });
      if (piece) {
        if (
          piece.color === byColor &&
          (piece.type === PieceType.ROOK || piece.type === PieceType.QUEEN)
        ) {
          return true;
        }
        break;
      }
      currentRow += dir.row;
      currentCol += dir.col;
    }
  }

  // Check sliding attacks: bishop/queen (diagonals)
  const diagonalDirections: Position[] = [
    { row: -1, col: -1 }, { row: -1, col: 1 },
    { row: 1, col: -1 },  { row: 1, col: 1 },
  ];
  for (const dir of diagonalDirections) {
    let currentRow = row + dir.row;
    let currentCol = col + dir.col;
    while (isInBounds({ row: currentRow, col: currentCol })) {
      const piece = getPieceAt(board, { row: currentRow, col: currentCol });
      if (piece) {
        if (
          piece.color === byColor &&
          (piece.type === PieceType.BISHOP || piece.type === PieceType.QUEEN)
        ) {
          return true;
        }
        break;
      }
      currentRow += dir.row;
      currentCol += dir.col;
    }
  }

  // Check king attacks
  const kingOffsets: Position[] = [
    { row: -1, col: -1 }, { row: -1, col: 0 }, { row: -1, col: 1 },
    { row: 0,  col: -1 },                        { row: 0,  col: 1 },
    { row: 1,  col: -1 }, { row: 1,  col: 0 },  { row: 1,  col: 1 },
  ];
  for (const offset of kingOffsets) {
    const kingPos: Position = { row: row + offset.row, col: col + offset.col };
    if (isInBounds(kingPos)) {
      const piece = getPieceAt(board, kingPos);
      if (piece && piece.type === PieceType.KING && piece.color === byColor) {
        return true;
      }
    }
  }

  return false;
}

export function isKingInCheck(board: Board, color: PieceColor): boolean {
  try {
    const kingPos = findKingPosition(board, color);
    const opposingColor = color === PieceColor.WHITE ? PieceColor.BLACK : PieceColor.WHITE;
    return isSquareAttacked(board, kingPos, opposingColor);
  } catch (error) {
    throw new Error(`Failed to determine check status for ${color}: ${(error as Error).message}`);
  }
}