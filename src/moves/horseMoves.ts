// bloom-deps:
import { Board, Position, Move } from '../types';

export function getHorseMoves(board: Board, pos: Position): Move[] {
  const { row: R, col: C } = pos;

  if (R < 0 || R > 9 || C < 0 || C > 8) {
    return [];
  }

  const piece = board[R][C];
  if (piece === null || piece.type !== 'horse') {
    return [];
  }

  const moves: Move[] = [];

  const legs: Array<{ legR: number; legC: number; targets: Array<{ tR: number; tC: number }> }> = [
    {
      legR: R - 1,
      legC: C,
      targets: [
        { tR: R - 2, tC: C - 1 },
        { tR: R - 2, tC: C + 1 },
      ],
    },
    {
      legR: R + 1,
      legC: C,
      targets: [
        { tR: R + 2, tC: C - 1 },
        { tR: R + 2, tC: C + 1 },
      ],
    },
    {
      legR: R,
      legC: C - 1,
      targets: [
        { tR: R - 1, tC: C - 2 },
        { tR: R + 1, tC: C - 2 },
      ],
    },
    {
      legR: R,
      legC: C + 1,
      targets: [
        { tR: R - 1, tC: C + 2 },
        { tR: R + 1, tC: C + 2 },
      ],
    },
  ];

  for (const { legR, legC, targets } of legs) {
    if (legR < 0 || legR > 9 || legC < 0 || legC > 8) {
      continue;
    }

    if (board[legR][legC] !== null) {
      continue;
    }

    for (const { tR, tC } of targets) {
      if (tR < 0 || tR > 9 || tC < 0 || tC > 8) {
        continue;
      }

      const target = board[tR][tC];
      if (target !== null && target.color === piece.color) {
        continue;
      }

      moves.push({
        from: { row: R, col: C },
        to: { row: tR, col: tC },
      });
    }
  }

  return moves;
}