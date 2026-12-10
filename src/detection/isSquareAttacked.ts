// bloom-deps:

import { Board, Square, Color } from '../types';

function inBounds(row: number, col: number): boolean {
  return row >= 0 && row < 8 && col >= 0 && col < 8;
}

export function isSquareAttacked(board: Board, target: Square, byColor: Color): boolean {
  if (!inBounds(target.row, target.col)) {
    return false;
  }

  // 1. Pawn attacks
  if (byColor === 'white') {
    // White pawns attack upward (toward lower row indices), so a white pawn at row+1 attacks target
    const pawnRow = target.row + 1;
    for (const dc of [-1, 1]) {
      const pawnCol = target.col + dc;
      if (inBounds(pawnRow, pawnCol)) {
        const piece = board[pawnRow][pawnCol];
        if (piece !== null && piece.color === 'white' && piece.type === 'pawn') {
          return true;
        }
      }
    }
  } else {
    // Black pawns attack downward (toward higher row indices), so a black pawn at row-1 attacks target
    const pawnRow = target.row - 1;
    for (const dc of [-1, 1]) {
      const pawnCol = target.col + dc;
      if (inBounds(pawnRow, pawnCol)) {
        const piece = board[pawnRow][pawnCol];
        if (piece !== null && piece.color === 'black' && piece.type === 'pawn') {
          return true;
        }
      }
    }
  }

  // 2. Knight attacks
  const knightOffsets: [number, number][] = [
    [-2, -1], [-2, +1],
    [-1, -2], [-1, +2],
    [+1, -2], [+1, +2],
    [+2, -1], [+2, +1],
  ];
  for (const [dR, dC] of knightOffsets) {
    const r = target.row + dR;
    const c = target.col + dC;
    if (inBounds(r, c)) {
      const piece = board[r][c];
      if (piece !== null && piece.color === byColor && piece.type === 'knight') {
        return true;
      }
    }
  }

  // 3. Sliding attacks (bishop/queen on diagonals)
  const diagonalDirs: [number, number][] = [[-1, -1], [-1, +1], [+1, -1], [+1, +1]];
  for (const [dR, dC] of diagonalDirs) {
    for (let n = 1; n <= 7; n++) {
      const r = target.row + n * dR;
      const c = target.col + n * dC;
      if (!inBounds(r, c)) break;
      const piece = board[r][c];
      if (piece !== null) {
        if (piece.color === byColor && (piece.type === 'bishop' || piece.type === 'queen')) {
          return true;
        }
        break;
      }
    }
  }

  // 4. Sliding attacks (rook/queen on orthogonals)
  const orthogonalDirs: [number, number][] = [[-1, 0], [+1, 0], [0, -1], [0, +1]];
  for (const [dR, dC] of orthogonalDirs) {
    for (let n = 1; n <= 7; n++) {
      const r = target.row + n * dR;
      const c = target.col + n * dC;
      if (!inBounds(r, c)) break;
      const piece = board[r][c];
      if (piece !== null) {
        if (piece.color === byColor && (piece.type === 'rook' || piece.type === 'queen')) {
          return true;
        }
        break;
      }
    }
  }

  // 5. King attacks
  const kingOffsets: [number, number][] = [
    [-1, -1], [-1, 0], [-1, +1],
    [0, -1],           [0, +1],
    [+1, -1], [+1, 0], [+1, +1],
  ];
  for (const [dR, dC] of kingOffsets) {
    const r = target.row + dR;
    const c = target.col + dC;
    if (inBounds(r, c)) {
      const piece = board[r][c];
      if (piece !== null && piece.color === byColor && piece.type === 'king') {
        return true;
      }
    }
  }

  return false;
}