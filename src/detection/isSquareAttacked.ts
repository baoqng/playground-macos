// bloom-deps:
import { Board, Position, PieceColor } from '../types';
import { isInBounds } from '../utils/isInBounds';

export function isSquareAttacked(board: Board, pos: Position, attackingColor: PieceColor): boolean {
  if (!Array.isArray(board) || board.length !== 8 || board.some(row => !Array.isArray(row) || row.length !== 8)) {
    throw new Error('board must be an 8×8 array');
  }
  if (pos.row < 0 || pos.row > 7 || pos.col < 0 || pos.col > 7) {
    throw new Error('pos.row and pos.col must be in the range [0, 7]');
  }

  const { row, col } = pos;

  // Check pawn attacks
  // White pawn at [R][C] attacks [R+1][C-1] and [R+1][C+1]
  // So white pawn attacks pos if pawn is at [row-1][col-1] or [row-1][col+1]
  // Black pawn at [R][C] attacks [R-1][C-1] and [R-1][C+1]
  // So black pawn attacks pos if pawn is at [row+1][col-1] or [row+1][col+1]
  if (attackingColor === 'white') {
    const pawnRow = row - 1;
    for (const pawnCol of [col - 1, col + 1]) {
      if (isInBounds({ row: pawnRow, col: pawnCol })) {
        const piece = board[pawnRow][pawnCol];
        if (piece && piece.color === 'white' && piece.type === 'pawn') {
          return true;
        }
      }
    }
  } else {
    const pawnRow = row + 1;
    for (const pawnCol of [col - 1, col + 1]) {
      if (isInBounds({ row: pawnRow, col: pawnCol })) {
        const piece = board[pawnRow][pawnCol];
        if (piece && piece.color === 'black' && piece.type === 'pawn') {
          return true;
        }
      }
    }
  }

  // Check knight attacks
  const knightMoves = [
    { dr: -2, dc: -1 }, { dr: -2, dc: 1 },
    { dr: -1, dc: -2 }, { dr: -1, dc: 2 },
    { dr: 1, dc: -2 },  { dr: 1, dc: 2 },
    { dr: 2, dc: -1 },  { dr: 2, dc: 1 },
  ];
  for (const { dr, dc } of knightMoves) {
    const knightPos = { row: row + dr, col: col + dc };
    if (isInBounds(knightPos)) {
      const piece = board[knightPos.row][knightPos.col];
      if (piece && piece.color === attackingColor && piece.type === 'knight') {
        return true;
      }
    }
  }

  // Check diagonal rays (bishop and queen)
  const diagonalDirs = [
    { dr: -1, dc: -1 }, { dr: -1, dc: 1 },
    { dr: 1, dc: -1 },  { dr: 1, dc: 1 },
  ];
  for (const { dr, dc } of diagonalDirs) {
    let r = row + dr;
    let c = col + dc;
    while (isInBounds({ row: r, col: c })) {
      const piece = board[r][c];
      if (piece) {
        if (piece.color === attackingColor && (piece.type === 'bishop' || piece.type === 'queen')) {
          return true;
        }
        break;
      }
      r += dr;
      c += dc;
    }
  }

  // Check orthogonal rays (rook and queen)
  const orthogonalDirs = [
    { dr: -1, dc: 0 }, { dr: 1, dc: 0 },
    { dr: 0, dc: -1 }, { dr: 0, dc: 1 },
  ];
  for (const { dr, dc } of orthogonalDirs) {
    let r = row + dr;
    let c = col + dc;
    while (isInBounds({ row: r, col: c })) {
      const piece = board[r][c];
      if (piece) {
        if (piece.color === attackingColor && (piece.type === 'rook' || piece.type === 'queen')) {
          return true;
        }
        break;
      }
      r += dr;
      c += dc;
    }
  }

  // Check king attacks
  const kingMoves = [
    { dr: -1, dc: -1 }, { dr: -1, dc: 0 }, { dr: -1, dc: 1 },
    { dr: 0, dc: -1 },                       { dr: 0, dc: 1 },
    { dr: 1, dc: -1 },  { dr: 1, dc: 0 },   { dr: 1, dc: 1 },
  ];
  for (const { dr, dc } of kingMoves) {
    const kingPos = { row: row + dr, col: col + dc };
    if (isInBounds(kingPos)) {
      const piece = board[kingPos.row][kingPos.col];
      if (piece && piece.color === attackingColor && piece.type === 'king') {
        return true;
      }
    }
  }

  return false;
}