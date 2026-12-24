// bloom-deps:
import { Board, Position, Move } from '../types';

export function getHorseMoves(board: Board, pos: Position): Move[] {
  const piece = board[pos.row][pos.col];
  if (piece === null || piece.type !== 'horse') {
    return [];
  }

  const moves: Move[] = [];
  const { row: R, col: C } = pos;

  const legs = [
    {
      legRow: R - 1, legCol: C,
      destinations: [
        { toRow: R - 2, toCol: C - 1 },
        { toRow: R - 2, toCol: C + 1 },
      ],
    },
    {
      legRow: R + 1, legCol: C,
      destinations: [
        { toRow: R + 2, toCol: C - 1 },
        { toRow: R + 2, toCol: C + 1 },
      ],
    },
    {
      legRow: R, legCol: C - 1,
      destinations: [
        { toRow: R - 1, toCol: C - 2 },
        { toRow: R + 1, toCol: C - 2 },
      ],
    },
    {
      legRow: R, legCol: C + 1,
      destinations: [
        { toRow: R - 1, toCol: C + 2 },
        { toRow: R + 1, toCol: C + 2 },
      ],
    },
  ];

  for (const leg of legs) {
    const { legRow, legCol, destinations } = leg;

    // Check leg cell is within bounds
    if (legRow < 0 || legRow > 9 || legCol < 0 || legCol > 8) {
      continue;
    }

    // Check leg cell is not blocked
    if (board[legRow][legCol] !== null) {
      continue;
    }

    for (const { toRow, toCol } of destinations) {
      // Check destination is within bounds
      if (toRow < 0 || toRow > 9 || toCol < 0 || toCol > 8) {
        continue;
      }

      // Check destination is empty or contains an enemy piece
      const target = board[toRow][toCol];
      if (target !== null && target.color === piece.color) {
        continue;
      }

      moves.push({
        from: { row: pos.row, col: pos.col },
        to: { row: toRow, col: toCol },
      });
    }
  }

  return moves;
}