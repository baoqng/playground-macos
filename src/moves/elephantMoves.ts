// bloom-deps:
import { Board, Position, Color, Move } from '../types';

export function getElephantMoves(board: Board, pos: Position, color: Color): Move[] {
  if (pos.row < 0 || pos.row > 9 || pos.col < 0 || pos.col > 8) {
    return [];
  }

  const piece = board[pos.row][pos.col];
  if (piece === null || piece.type !== 'elephant' || piece.color !== color) {
    return [];
  }

  const candidates: Array<{ tR: number; tC: number; bR: number; bC: number }> = [
    { tR: pos.row - 2, tC: pos.col - 2, bR: pos.row - 1, bC: pos.col - 1 },
    { tR: pos.row - 2, tC: pos.col + 2, bR: pos.row - 1, bC: pos.col + 1 },
    { tR: pos.row + 2, tC: pos.col - 2, bR: pos.row + 1, bC: pos.col - 1 },
    { tR: pos.row + 2, tC: pos.col + 2, bR: pos.row + 1, bC: pos.col + 1 },
  ];

  const moves: Move[] = [];

  for (const { tR, tC, bR, bC } of candidates) {
    if (tR < 0 || tR > 9 || tC < 0 || tC > 8) {
      continue;
    }

    if (color === 'red' && tR < 5) {
      continue;
    }
    if (color === 'black' && tR > 4) {
      continue;
    }

    if (board[bR][bC] !== null) {
      continue;
    }

    const target = board[tR][tC];
    if (target !== null && target.color === color) {
      continue;
    }

    moves.push({
      from: { row: pos.row, col: pos.col },
      to: { row: tR, col: tC },
    });
  }

  return moves;
}