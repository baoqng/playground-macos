// bloom-deps:
import { Board, Color } from '../types';

export function isSquareAttacked(
  board: Board,
  row: number,
  col: number,
  byColor: Color
): boolean {
  if (row < 0 || row > 7 || col < 0 || col > 7) {
    return false;
  }

  // 1. Pawn attacks
  if (byColor === 'white') {
    // White pawns attack from below (higher row index)
    const pawnRow = row + 1;
    if (pawnRow >= 0 && pawnRow <= 7) {
      const leftCol = col - 1;
      const rightCol = col + 1;
      if (leftCol >= 0 && leftCol <= 7) {
        const piece = board[pawnRow][leftCol];
        if (piece !== null && piece !== undefined && piece.type === 'pawn' && piece.color === 'white') {
          return true;
        }
      }
      if (rightCol >= 0 && rightCol <= 7) {
        const piece = board[pawnRow][rightCol];
        if (piece !== null && piece !== undefined && piece.type === 'pawn' && piece.color === 'white') {
          return true;
        }
      }
    }
  } else {
    // Black pawns attack from above (lower row index)
    const pawnRow = row - 1;
    if (pawnRow >= 0 && pawnRow <= 7) {
      const leftCol = col - 1;
      const rightCol = col + 1;
      if (leftCol >= 0 && leftCol <= 7) {
        const piece = board[pawnRow][leftCol];
        if (piece !== null && piece !== undefined && piece.type === 'pawn' && piece.color === 'black') {
          return true;
        }
      }
      if (rightCol >= 0 && rightCol <= 7) {
        const piece = board[pawnRow][rightCol];
        if (piece !== null && piece !== undefined && piece.type === 'pawn' && piece.color === 'black') {
          return true;
        }
      }
    }
  }

  // 2. Knight attacks
  const knightOffsets: [number, number][] = [
    [-2, -1], [-2, 1],
    [-1, -2], [-1, 2],
    [1, -2],  [1, 2],
    [2, -1],  [2, 1],
  ];
  for (const [dR, dC] of knightOffsets) {
    const nRow = row + dR;
    const nCol = col + dC;
    if (nRow >= 0 && nRow <= 7 && nCol >= 0 && nCol <= 7) {
      const piece = board[nRow][nCol];
      if (piece !== null && piece !== undefined && piece.type === 'knight' && piece.color === byColor) {
        return true;
      }
    }
  }

  // 3. Bishop/Queen diagonal attacks
  const diagonalDirs: [number, number][] = [[-1, -1], [-1, 1], [1, -1], [1, 1]];
  for (const [dR, dC] of diagonalDirs) {
    for (let n = 1; n <= 7; n++) {
      const nRow = row + n * dR;
      const nCol = col + n * dC;
      if (nRow < 0 || nRow > 7 || nCol < 0 || nCol > 7) {
        break;
      }
      const piece = board[nRow][nCol];
      if (piece !== null && piece !== undefined) {
        if (piece.color === byColor && (piece.type === 'bishop' || piece.type === 'queen')) {
          return true;
        }
        // Blocked by any other piece
        break;
      }
    }
  }

  // 4. Rook/Queen orthogonal attacks
  const orthogonalDirs: [number, number][] = [[-1, 0], [1, 0], [0, -1], [0, 1]];
  for (const [dR, dC] of orthogonalDirs) {
    for (let n = 1; n <= 7; n++) {
      const nRow = row + n * dR;
      const nCol = col + n * dC;
      if (nRow < 0 || nRow > 7 || nCol < 0 || nCol > 7) {
        break;
      }
      const piece = board[nRow][nCol];
      if (piece !== null && piece !== undefined) {
        if (piece.color === byColor && (piece.type === 'rook' || piece.type === 'queen')) {
          return true;
        }
        // Blocked by any other piece
        break;
      }
    }
  }

  // 5. King attacks
  for (let dR = -1; dR <= 1; dR++) {
    for (let dC = -1; dC <= 1; dC++) {
      if (dR === 0 && dC === 0) continue;
      const nRow = row + dR;
      const nCol = col + dC;
      if (nRow >= 0 && nRow <= 7 && nCol >= 0 && nCol <= 7) {
        const piece = board[nRow][nCol];
        if (piece !== null && piece !== undefined && piece.type === 'king' && piece.color === byColor) {
          return true;
        }
      }
    }
  }

  return false;
}