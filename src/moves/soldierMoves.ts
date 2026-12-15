// bloom-deps:
import { BoardState, Position } from '../types';

export function getSoldierMoves(board: BoardState, pos: Position): Position[] {
  const piece = board[pos.row][pos.col];

  if (piece === null || piece.type !== 'soldier') {
    return [];
  }

  const candidates: Position[] = [];
  const { row, col } = pos;

  if (piece.color === 'red') {
    // Forward: toward row 0
    candidates.push({ row: row - 1, col });

    // Sideways: only after crossing the river (row <= 4)
    if (row <= 4) {
      candidates.push({ row, col: col - 1 });
      candidates.push({ row, col: col + 1 });
    }
  } else {
    // Black: forward toward row 9
    candidates.push({ row: row + 1, col });

    // Sideways: only after crossing the river (row >= 5)
    if (row >= 5) {
      candidates.push({ row, col: col - 1 });
      candidates.push({ row, col: col + 1 });
    }
  }

  const result: Position[] = [];

  for (const candidate of candidates) {
    const { row: tR, col: tC } = candidate;

    // Bounds check
    if (tR < 0 || tR > 9 || tC < 0 || tC > 8) {
      continue;
    }

    const target = board[tR][tC];

    // Valid if empty or occupied by opponent
    if (target === null || target.color !== piece.color) {
      result.push(candidate);
    }
  }

  return result;
}