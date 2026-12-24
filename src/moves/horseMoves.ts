// bloom-deps:
import { Board, Position, Move } from '../types';

export function getHorseMoves(board: Board, pos: Position): Move[] {
  const { row: R, col: C } = pos;

  const piece = board[R][C];
  if (piece === null || piece.type !== 'horse') {
    return [];
  }

  const horseColor = piece.color;

  const candidates: Array<{ toRow: number; toCol: number; blockRow: number; blockCol: number }> = [
    { toRow: R - 2, toCol: C - 1, blockRow: R - 1, blockCol: C },
    { toRow: R - 2, toCol: C + 1, blockRow: R - 1, blockCol: C },
    { toRow: R + 2, toCol: C - 1, blockRow: R + 1, blockCol: C },
    { toRow: R + 2, toCol: C + 1, blockRow: R + 1, blockCol: C },
    { toRow: R - 1, toCol: C - 2, blockRow: R, blockCol: C - 1 },
    { toRow: R - 1, toCol: C + 2, blockRow: R, blockCol: C + 1 },
    { toRow: R + 1, toCol: C - 2, blockRow: R, blockCol: C - 1 },
    { toRow: R + 1, toCol: C + 2, blockRow: R, blockCol: C + 1 },
  ];

  const moves: Move[] = [];

  for (const { toRow, toCol, blockRow, blockCol } of candidates) {
    // Check blocking square is within bounds
    if (blockRow < 0 || blockRow > 9 || blockCol < 0 || blockCol > 8) {
      continue;
    }

    // Check blocking square is empty
    if (board[blockRow][blockCol] !== null) {
      continue;
    }

    // Check destination is within bounds
    if (toRow < 0 || toRow > 9 || toCol < 0 || toCol > 8) {
      continue;
    }

    // Check destination is empty or contains an opponent's piece
    const target = board[toRow][toCol];
    if (target !== null && target.color === horseColor) {
      continue;
    }

    moves.push({
      from: { row: R, col: C },
      to: { row: toRow, col: toCol },
    });
  }

  return moves;
}