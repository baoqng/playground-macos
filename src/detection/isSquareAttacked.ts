// bloom-deps:
import { Piece, Square, Color, PieceType } from '../types';

export function isSquareAttacked(
  board: (Piece | null)[][],
  square: Square,
  byColor: Color
): boolean {
  const { row, col } = square;

  // Check pawn attacks
  const pawnDirection = byColor === Color.White ? -1 : 1; // direction FROM attacker TO target
  // A white pawn at [R][C] attacks [R+1][C±1], so if target is at [row][col],
  // a white pawn attacking it would be at [row-1][col±1]
  // A black pawn at [R][C] attacks [R-1][C±1], so if target is at [row][col],
  // a black pawn attacking it would be at [row+1][col±1]
  const pawnRow = row + pawnDirection;
  if (pawnRow >= 0 && pawnRow <= 7) {
    for (const dc of [-1, 1]) {
      const pawnCol = col + dc;
      if (pawnCol >= 0 && pawnCol <= 7) {
        const piece = board[pawnRow][pawnCol];
        if (piece && piece.type === PieceType.Pawn && piece.color === byColor) {
          return true;
        }
      }
    }
  }

  // Check knight attacks
  const knightMoves = [
    [-2, -1], [-2, 1],
    [-1, -2], [-1, 2],
    [1, -2], [1, 2],
    [2, -1], [2, 1],
  ];
  for (const [dr, dc] of knightMoves) {
    const r = row + dr;
    const c = col + dc;
    if (r >= 0 && r <= 7 && c >= 0 && c <= 7) {
      const piece = board[r][c];
      if (piece && piece.type === PieceType.Knight && piece.color === byColor) {
        return true;
      }
    }
  }

  // Check sliding pieces: bishops and queens (diagonals)
  const diagonalDirections = [[-1, -1], [-1, 1], [1, -1], [1, 1]];
  for (const [dr, dc] of diagonalDirections) {
    let r = row + dr;
    let c = col + dc;
    while (r >= 0 && r <= 7 && c >= 0 && c <= 7) {
      const piece = board[r][c];
      if (piece) {
        if (piece.color === byColor && (piece.type === PieceType.Bishop || piece.type === PieceType.Queen)) {
          return true;
        }
        break; // blocked by any piece
      }
      r += dr;
      c += dc;
    }
  }

  // Check sliding pieces: rooks and queens (orthogonal)
  const orthogonalDirections = [[-1, 0], [1, 0], [0, -1], [0, 1]];
  for (const [dr, dc] of orthogonalDirections) {
    let r = row + dr;
    let c = col + dc;
    while (r >= 0 && r <= 7 && c >= 0 && c <= 7) {
      const piece = board[r][c];
      if (piece) {
        if (piece.color === byColor && (piece.type === PieceType.Rook || piece.type === PieceType.Queen)) {
          return true;
        }
        break; // blocked by any piece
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
    if (r >= 0 && r <= 7 && c >= 0 && c <= 7) {
      const piece = board[r][c];
      if (piece && piece.type === PieceType.King && piece.color === byColor) {
        return true;
      }
    }
  }

  return false;
}