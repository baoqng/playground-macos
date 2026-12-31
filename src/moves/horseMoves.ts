// bloom-deps:
import { Board, Position, Move } from '../types';

export function getHorseMoves(board: Board, pos: Position): Move[] {
  const { row: R, col: C } = pos;
  const piece = board[R][C];

  if (!piece || piece.type !== 'horse') {
    return [];
  }

  const color = piece.color;

  const directions: Array<{ legRow: number; legCol: number; destRow: number; destCol: number }> = [
    { legRow: R - 1, legCol: C,     destRow: R - 2, destCol: C - 1 },
    { legRow: R - 1, legCol: C,     destRow: R - 2, destCol: C + 1 },
    { legRow: R + 1, legCol: C,     destRow: R + 2, destCol: C - 1 },
    { legRow: R + 1, legCol: C,     destRow: R + 2, destCol: C + 1 },
    { legRow: R,     legCol: C - 1, destRow: R - 1, destCol: C - 2 },
    { legRow: R,     legCol: C + 1, destRow: R - 1, destCol: C + 2 },
    { legRow: R,     legCol: C - 1, destRow: R + 1, destCol: C - 2 },
    { legRow: R,     legCol: C + 1, destRow: R + 1, destCol: C + 2 },
  ];

  const moves: Move[] = [];

  for (const { legRow, legCol, destRow, destCol } of directions) {
    // Check if leg cell is on the board and empty
    if (legRow < 0 || legRow > 9 || legCol < 0 || legCol > 8) {
      continue;
    }
    if (board[legRow][legCol] !== null) {
      continue;
    }

    // Check if destination is on the board
    if (destRow < 0 || destRow > 9 || destCol < 0 || destCol > 8) {
      continue;
    }

    // Check destination: empty or enemy
    const target = board[destRow][destCol];
    if (target !== null && target.color === color) {
      continue;
    }

    moves.push({
      from: { row: R, col: C },
      to: { row: destRow, col: destCol },
    });
  }

  return moves;
}