// bloom-deps:
import { BoardState, Position } from '../types';

export function getHorseMoves(board: BoardState, pos: Position): Position[] {
  const { row: R, col: C } = pos;
  const piece = board[R][C];

  if (piece === null || piece.type !== 'horse') {
    return [];
  }

  const moves: Array<{ tR: number; tC: number; blockRow: number; blockCol: number }> = [
    { tR: R - 2, tC: C - 1, blockRow: R - 1, blockCol: C },
    { tR: R - 2, tC: C + 1, blockRow: R - 1, blockCol: C },
    { tR: R + 2, tC: C - 1, blockRow: R + 1, blockCol: C },
    { tR: R + 2, tC: C + 1, blockRow: R + 1, blockCol: C },
    { tR: R - 1, tC: C - 2, blockRow: R, blockCol: C - 1 },
    { tR: R - 1, tC: C + 2, blockRow: R, blockCol: C + 1 },
    { tR: R + 1, tC: C - 2, blockRow: R, blockCol: C - 1 },
    { tR: R + 1, tC: C + 2, blockRow: R, blockCol: C + 1 },
  ];

  const result: Position[] = [];

  for (const { tR, tC, blockRow, blockCol } of moves) {
    if (tR < 0 || tR > 9 || tC < 0 || tC > 8) {
      continue;
    }

    if (board[blockRow][blockCol] !== null) {
      continue;
    }

    const target = board[tR][tC];
    if (target !== null && target.color === piece.color) {
      continue;
    }

    result.push({ row: tR, col: tC });
  }

  return result;
}