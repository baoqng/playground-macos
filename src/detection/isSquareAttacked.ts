// bloom-deps:
import { Piece, Position, Color } from '../types';

export function isSquareAttacked(
  board: (Piece | null)[][],
  pos: Position,
  attackerColor: Color
): boolean {
  const { row, col } = pos;

  const inBounds = (r: number, c: number): boolean =>
    r >= 0 && r < 8 && c >= 0 && c < 8;

  // Knight attacks
  const knightOffsets = [
    [-2, -1], [-2, 1], [-1, -2], [-1, 2],
    [1, -2], [1, 2], [2, -1], [2, 1],
  ];
  for (const [dr, dc] of knightOffsets) {
    const r = row + dr;
    const c = col + dc;
    if (inBounds(r, c)) {
      const piece = board[r][c];
      if (piece && piece.color === attackerColor && piece.type === 'knight') {
        return true;
      }
    }
  }

  // Pawn attacks
  // White pawn at [R][C] attacks [R+1][C-1] and [R+1][C+1]
  // So pos is attacked by white pawn at [pos.row-1][pos.col±1]
  // Black pawn at [R][C] attacks [R-1][C-1] and [R-1][C+1]
  // So pos is attacked by black pawn at [pos.row+1][pos.col±1]
  if (attackerColor === 'white') {
    const pawnRow = row - 1;
    for (const dc of [-1, 1]) {
      const pawnCol = col + dc;
      if (inBounds(pawnRow, pawnCol)) {
        const piece = board[pawnRow][pawnCol];
        if (piece && piece.color === 'white' && piece.type === 'pawn') {
          return true;
        }
      }
    }
  } else {
    const pawnRow = row + 1;
    for (const dc of [-1, 1]) {
      const pawnCol = col + dc;
      if (inBounds(pawnRow, pawnCol)) {
        const piece = board[pawnRow][pawnCol];
        if (piece && piece.color === 'black' && piece.type === 'pawn') {
          return true;
        }
      }
    }
  }

  // King attacks
  const kingOffsets = [
    [-1, -1], [-1, 0], [-1, 1],
    [0, -1],           [0, 1],
    [1, -1],  [1, 0],  [1, 1],
  ];
  for (const [dr, dc] of kingOffsets) {
    const r = row + dr;
    const c = col + dc;
    if (inBounds(r, c)) {
      const piece = board[r][c];
      if (piece && piece.color === attackerColor && piece.type === 'king') {
        return true;
      }
    }
  }

  // Sliding piece rays
  // Diagonal rays: bishop and queen
  const diagonalDirs = [[-1, -1], [-1, 1], [1, -1], [1, 1]];
  for (const [dr, dc] of diagonalDirs) {
    let r = row + dr;
    let c = col + dc;
    while (inBounds(r, c)) {
      const piece = board[r][c];
      if (piece) {
        if (
          piece.color === attackerColor &&
          (piece.type === 'bishop' || piece.type === 'queen')
        ) {
          return true;
        }
        break; // blocked by any piece
      }
      r += dr;
      c += dc;
    }
  }

  // Straight rays: rook and queen
  const straightDirs = [[-1, 0], [1, 0], [0, -1], [0, 1]];
  for (const [dr, dc] of straightDirs) {
    let r = row + dr;
    let c = col + dc;
    while (inBounds(r, c)) {
      const piece = board[r][c];
      if (piece) {
        if (
          piece.color === attackerColor &&
          (piece.type === 'rook' || piece.type === 'queen')
        ) {
          return true;
        }
        break; // blocked by any piece
      }
      r += dr;
      c += dc;
    }
  }

  return false;
}