// bloom-deps:
import { Piece, Position, Color, PieceType } from '../types';
import { isInBounds } from '../utils/isInBounds';
import { getPieceAt } from '../utils/getPieceAt';

export function isSquareAttacked(
  board: (Piece | null)[][],
  pos: Position,
  byColor: Color
): boolean {
  const { row, col } = pos;

  // Check knight attacks
  const knightMoves = [
    { row: row - 2, col: col - 1 },
    { row: row - 2, col: col + 1 },
    { row: row - 1, col: col - 2 },
    { row: row - 1, col: col + 2 },
    { row: row + 1, col: col - 2 },
    { row: row + 1, col: col + 2 },
    { row: row + 2, col: col - 1 },
    { row: row + 2, col: col + 1 },
  ];
  for (const knightPos of knightMoves) {
    if (isInBounds(knightPos)) {
      const piece = getPieceAt(board, knightPos);
      if (piece && piece.color === byColor && piece.type === PieceType.Knight) {
        return true;
      }
    }
  }

  // Check pawn attacks
  // White pawns attack upward (row+1), so a white pawn at [row-1][col±1] attacks [row][col]
  // Black pawns attack downward (row-1), so a black pawn at [row+1][col±1] attacks [row][col]
  if (byColor === Color.White) {
    const pawnRow = row - 1;
    for (const pawnCol of [col - 1, col + 1]) {
      const pawnPos = { row: pawnRow, col: pawnCol };
      if (isInBounds(pawnPos)) {
        const piece = getPieceAt(board, pawnPos);
        if (piece && piece.color === Color.White && piece.type === PieceType.Pawn) {
          return true;
        }
      }
    }
  } else {
    const pawnRow = row + 1;
    for (const pawnCol of [col - 1, col + 1]) {
      const pawnPos = { row: pawnRow, col: pawnCol };
      if (isInBounds(pawnPos)) {
        const piece = getPieceAt(board, pawnPos);
        if (piece && piece.color === Color.Black && piece.type === PieceType.Pawn) {
          return true;
        }
      }
    }
  }

  // Check king attacks
  const kingMoves = [
    { row: row - 1, col: col - 1 },
    { row: row - 1, col: col },
    { row: row - 1, col: col + 1 },
    { row: row,     col: col - 1 },
    { row: row,     col: col + 1 },
    { row: row + 1, col: col - 1 },
    { row: row + 1, col: col },
    { row: row + 1, col: col + 1 },
  ];
  for (const kingPos of kingMoves) {
    if (isInBounds(kingPos)) {
      const piece = getPieceAt(board, kingPos);
      if (piece && piece.color === byColor && piece.type === PieceType.King) {
        return true;
      }
    }
  }

  // Check sliding piece attacks along diagonals (bishop and queen)
  const diagonalDirs = [
    { dr: -1, dc: -1 },
    { dr: -1, dc: +1 },
    { dr: +1, dc: -1 },
    { dr: +1, dc: +1 },
  ];
  for (const { dr, dc } of diagonalDirs) {
    let r = row + dr;
    let c = col + dc;
    while (isInBounds({ row: r, col: c })) {
      const piece = getPieceAt(board, { row: r, col: c });
      if (piece) {
        if (
          piece.color === byColor &&
          (piece.type === PieceType.Bishop || piece.type === PieceType.Queen)
        ) {
          return true;
        }
        break;
      }
      r += dr;
      c += dc;
    }
  }

  // Check sliding piece attacks along orthogonals (rook and queen)
  const orthogonalDirs = [
    { dr: -1, dc: 0 },
    { dr: +1, dc: 0 },
    { dr: 0,  dc: -1 },
    { dr: 0,  dc: +1 },
  ];
  for (const { dr, dc } of orthogonalDirs) {
    let r = row + dr;
    let c = col + dc;
    while (isInBounds({ row: r, col: c })) {
      const piece = getPieceAt(board, { row: r, col: c });
      if (piece) {
        if (
          piece.color === byColor &&
          (piece.type === PieceType.Rook || piece.type === PieceType.Queen)
        ) {
          return true;
        }
        break;
      }
      r += dr;
      c += dc;
    }
  }

  return false;
}