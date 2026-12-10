// bloom-deps:
import { Board, Position, Color } from '../types';

export function isSquareAttacked(board: Board, square: Position, byColor: Color): boolean {
  const { row, col } = square;

  // If square is out of bounds, return false
  if (row < 0 || row > 7 || col < 0 || col > 7) {
    return false;
  }

  const inBounds = (r: number, c: number): boolean =>
    r >= 0 && r <= 7 && c >= 0 && c <= 7;

  // Check pawn attacks
  if (byColor === 'white') {
    // White pawns attack upward (from higher row to lower row)
    // A white pawn at [row+1][col-1] or [row+1][col+1] attacks this square
    const pawnRow = row + 1;
    if (inBounds(pawnRow, col - 1)) {
      const piece = board[pawnRow][col - 1];
      if (piece && piece.color === 'white' && piece.type === 'pawn') {
        return true;
      }
    }
    if (inBounds(pawnRow, col + 1)) {
      const piece = board[pawnRow][col + 1];
      if (piece && piece.color === 'white' && piece.type === 'pawn') {
        return true;
      }
    }
  } else {
    // Black pawns attack downward (from lower row to higher row)
    // A black pawn at [row-1][col-1] or [row-1][col+1] attacks this square
    const pawnRow = row - 1;
    if (inBounds(pawnRow, col - 1)) {
      const piece = board[pawnRow][col - 1];
      if (piece && piece.color === 'black' && piece.type === 'pawn') {
        return true;
      }
    }
    if (inBounds(pawnRow, col + 1)) {
      const piece = board[pawnRow][col + 1];
      if (piece && piece.color === 'black' && piece.type === 'pawn') {
        return true;
      }
    }
  }

  // Check knight attacks
  const knightOffsets: [number, number][] = [
    [-2, -1], [-2, +1],
    [-1, -2], [-1, +2],
    [+1, -2], [+1, +2],
    [+2, -1], [+2, +1],
  ];
  for (const [dR, dC] of knightOffsets) {
    const r = row + dR;
    const c = col + dC;
    if (inBounds(r, c)) {
      const piece = board[r][c];
      if (piece && piece.color === byColor && piece.type === 'knight') {
        return true;
      }
    }
  }

  // Check king attacks
  const kingOffsets: [number, number][] = [
    [-1, -1], [-1, 0], [-1, +1],
    [0, -1],           [0, +1],
    [+1, -1], [+1, 0], [+1, +1],
  ];
  for (const [dR, dC] of kingOffsets) {
    const r = row + dR;
    const c = col + dC;
    if (inBounds(r, c)) {
      const piece = board[r][c];
      if (piece && piece.color === byColor && piece.type === 'king') {
        return true;
      }
    }
  }

  // Check orthogonal sliding attacks (rook or queen)
  const orthogonalRays: [number, number][] = [
    [-1, 0], [+1, 0], [0, -1], [0, +1],
  ];
  for (const [dR, dC] of orthogonalRays) {
    for (let n = 1; n <= 7; n++) {
      const r = row + n * dR;
      const c = col + n * dC;
      if (!inBounds(r, c)) {
        break;
      }
      const piece = board[r][c];
      if (piece !== null) {
        if (piece.color === byColor && (piece.type === 'rook' || piece.type === 'queen')) {
          return true;
        }
        break;
      }
    }
  }

  // Check diagonal sliding attacks (bishop or queen)
  const diagonalRays: [number, number][] = [
    [-1, -1], [-1, +1], [+1, -1], [+1, +1],
  ];
  for (const [dR, dC] of diagonalRays) {
    for (let n = 1; n <= 7; n++) {
      const r = row + n * dR;
      const c = col + n * dC;
      if (!inBounds(r, c)) {
        break;
      }
      const piece = board[r][c];
      if (piece !== null) {
        if (piece.color === byColor && (piece.type === 'bishop' || piece.type === 'queen')) {
          return true;
        }
        break;
      }
    }
  }

  return false;
}