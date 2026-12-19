// bloom-deps:
import { Board, Position, Color, Move } from '../types';

export function getHorseMoves(board: Board, pos: Position, color: Color): Move[] {
  if (
    pos.row < 0 || pos.row > 9 ||
    pos.col < 0 || pos.col > 8
  ) {
    return [];
  }

  const piece = board[pos.row][pos.col];
  if (piece === null || piece.type !== 'horse' || piece.color !== color) {
    return [];
  }

  const R = pos.row;
  const C = pos.col;

  const candidates: Array<{ tR: number; tC: number; legR: number; legC: number }> = [
    { tR: R - 2, tC: C - 1, legR: R - 1, legC: C },
    { tR: R - 2, tC: C + 1, legR: R - 1, legC: C },
    { tR: R + 2, tC: C - 1, legR: R + 1, legC: C },
    { tR: R + 2, tC: C + 1, legR: R + 1, legC: C },
    { tR: R - 1, tC: C - 2, legR: R, legC: C - 1 },
    { tR: R - 1, tC: C + 2, legR: R, legC: C + 1 },
    { tR: R + 1, tC: C - 2, legR: R, legC: C - 1 },
    { tR: R + 1, tC: C + 2, legR: R, legC: C + 1 },
  ];

  const moves: Move[] = [];

  for (const { tR, tC, legR, legC } of candidates) {
    if (tR < 0 || tR > 9 || tC < 0 || tC > 8) {
      continue;
    }

    const legCell = board[legR][legC];
    if (legCell !== null) {
      continue;
    }

    const targetCell = board[tR][tC];
    if (targetCell !== null && targetCell.color === color) {
      continue;
    }

    moves.push({
      from: { row: R, col: C },
      to: { row: tR, col: tC },
    });
  }

  return moves;
}