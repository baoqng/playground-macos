// bloom-deps:
import { Board, Position, Color, Move } from '../types';

export function getHorseMoves(board: Board, pos: Position, color: Color): Move[] {
  const piece = board[pos.row][pos.col];
  if (!piece || piece.type !== 'horse' || piece.color !== color) {
    return [];
  }

  const { row, col } = pos;

  const candidates: Array<{ tR: number; tC: number; lR: number; lC: number }> = [
    { tR: row - 2, tC: col - 1, lR: row - 1, lC: col },
    { tR: row - 2, tC: col + 1, lR: row - 1, lC: col },
    { tR: row + 2, tC: col - 1, lR: row + 1, lC: col },
    { tR: row + 2, tC: col + 1, lR: row + 1, lC: col },
    { tR: row - 1, tC: col - 2, lR: row, lC: col - 1 },
    { tR: row + 1, tC: col - 2, lR: row, lC: col - 1 },
    { tR: row - 1, tC: col + 2, lR: row, lC: col + 1 },
    { tR: row + 1, tC: col + 2, lR: row, lC: col + 1 },
  ];

  const moves: Move[] = [];

  for (const { tR, tC, lR, lC } of candidates) {
    if (tR < 0 || tR > 9 || tC < 0 || tC > 8) {
      continue;
    }

    if (board[lR][lC] !== null) {
      continue;
    }

    const destCell = board[tR][tC];
    if (destCell !== null && destCell.color === color) {
      continue;
    }

    const move: Move = {
      from: { row: pos.row, col: pos.col },
      to: { row: tR, col: tC },
    };

    if (destCell !== null) {
      move.captured = destCell;
    }

    moves.push(move);
  }

  return moves;
}