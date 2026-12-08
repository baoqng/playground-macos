// bloom-deps:
import { Piece, Color, PieceType } from '../types';
import { isInBounds } from '../utils/isInBounds';

export function isSquareAttacked(
  board: (Piece | null)[][],
  row: number,
  col: number,
  byColor: Color
): boolean {
  if (!Array.isArray(board) || board.length !== 8) {
    throw new Error('board must be an 8×8 2D array');
  }
  for (let r = 0; r < 8; r++) {
    if (!Array.isArray(board[r]) || board[r].length !== 8) {
      throw new Error('board must be an 8×8 2D array');
    }
    for (let c = 0; c < 8; c++) {
      const cell = board[r][c];
      if (cell !== null && (typeof cell !== 'object' || !('type' in cell) || !('color' in cell))) {
        throw new Error('each board cell must be a Piece object or null');
      }
    }
  }

  // Check pawn attacks
  // Convention: row 0 is white's back rank (rank 1). White pawns move up (increasing row index).
  // White pawn at [R][C] attacks [R+1][C-1] and [R+1][C+1].
  // To check if byColor=White attacks (row, col), look for white pawns at (row-1, col-1) and (row-1, col+1).
  // Black pawn at [R][C] attacks [R-1][C-1] and [R-1][C+1].
  // To check if byColor=Black attacks (row, col), look for black pawns at (row+1, col-1) and (row+1, col+1).
  if (byColor === Color.White) {
    const pawnSources = [
      [row - 1, col - 1],
      [row - 1, col + 1],
    ];
    for (const [pr, pc] of pawnSources) {
      if (isInBounds(pr, pc)) {
        const piece = board[pr][pc];
        if (piece !== null && piece.type === PieceType.Pawn && piece.color === Color.White) {
          return true;
        }
      }
    }
  } else {
    const pawnSources = [
      [row + 1, col - 1],
      [row + 1, col + 1],
    ];
    for (const [pr, pc] of pawnSources) {
      if (isInBounds(pr, pc)) {
        const piece = board[pr][pc];
        if (piece !== null && piece.type === PieceType.Pawn && piece.color === Color.Black) {
          return true;
        }
      }
    }
  }

  // Check knight attacks
  const knightOffsets = [
    [-2, -1], [-2, 1],
    [-1, -2], [-1, 2],
    [1, -2], [1, 2],
    [2, -1], [2, 1],
  ];
  for (const [dr, dc] of knightOffsets) {
    const nr = row + dr;
    const nc = col + dc;
    if (isInBounds(nr, nc)) {
      const piece = board[nr][nc];
      if (piece !== null && piece.type === PieceType.Knight && piece.color === byColor) {
        return true;
      }
    }
  }

  // Check diagonal sliding attacks (bishop/queen)
  const diagonalDirs = [
    [-1, -1], [-1, 1],
    [1, -1], [1, 1],
  ];
  for (const [dr, dc] of diagonalDirs) {
    let nr = row + dr;
    let nc = col + dc;
    while (isInBounds(nr, nc)) {
      const piece = board[nr][nc];
      if (piece !== null) {
        if (
          piece.color === byColor &&
          (piece.type === PieceType.Bishop || piece.type === PieceType.Queen)
        ) {
          return true;
        }
        break;
      }
      nr += dr;
      nc += dc;
    }
  }

  // Check orthogonal sliding attacks (rook/queen)
  const orthogonalDirs = [
    [-1, 0], [1, 0],
    [0, -1], [0, 1],
  ];
  for (const [dr, dc] of orthogonalDirs) {
    let nr = row + dr;
    let nc = col + dc;
    while (isInBounds(nr, nc)) {
      const piece = board[nr][nc];
      if (piece !== null) {
        if (
          piece.color === byColor &&
          (piece.type === PieceType.Rook || piece.type === PieceType.Queen)
        ) {
          return true;
        }
        break;
      }
      nr += dr;
      nc += dc;
    }
  }

  // Check king attacks
  const kingOffsets = [
    [-1, -1], [-1, 0], [-1, 1],
    [0, -1],           [0, 1],
    [1, -1],  [1, 0],  [1, 1],
  ];
  for (const [dr, dc] of kingOffsets) {
    const nr = row + dr;
    const nc = col + dc;
    if (isInBounds(nr, nc)) {
      const piece = board[nr][nc];
      if (piece !== null && piece.type === PieceType.King && piece.color === byColor) {
        return true;
      }
    }
  }

  return false;
}