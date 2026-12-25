// bloom-deps:
import { Board, Position, Move, RED_PALACE, BLACK_PALACE } from '../types';

export function getAdvisorMoves(board: Board, pos: Position): Move[] {
  const { row, col } = pos;

  // Check if pos is out of bounds
  if (row < 0 || row > 9 || col < 0 || col > 8) {
    return [];
  }

  const piece = board[row][col];

  // If cell is null or piece is not an advisor, return []
  if (piece === null || piece.type !== 'advisor') {
    return [];
  }

  const color = piece.color;
  const palace = color === 'red' ? RED_PALACE : BLACK_PALACE;

  const offsets = [
    [-1, -1],
    [-1, +1],
    [+1, -1],
    [+1, +1],
  ];

  const moves: Move[] = [];

  for (const [dR, dC] of offsets) {
    const tR = row + dR;
    const tC = col + dC;

    // Check palace bounds
    if (tR < palace.rowMin || tR > palace.rowMax || tC < palace.colMin || tC > palace.colMax) {
      continue;
    }

    // Check board bounds (should be implied by palace bounds, but be safe)
    if (tR < 0 || tR > 9 || tC < 0 || tC > 8) {
      continue;
    }

    const target = board[tR][tC];

    // Target must be empty or occupied by opponent's piece
    if (target === null || target.color !== color) {
      moves.push({
        from: { row, col },
        to: { row: tR, col: tC },
      });
    }
  }

  return moves;
}