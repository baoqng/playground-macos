// bloom-deps:
import { Board, Position, Color, Move } from '../types';

export function getHorseMoves(board: Board, pos: Position, color: Color): Move[] {
  // Validate pos is on the board
  if (pos.row < 0 || pos.row > 9 || pos.col < 0 || pos.col > 8) {
    return [];
  }

  // Validate the piece at pos is a horse of the given color
  const piece = board[pos.row][pos.col];
  if (!piece || piece.type !== 'horse' || piece.color !== color) {
    return [];
  }

  const R = pos.row;
  const C = pos.col;

  // Each candidate: [rowOffset, colOffset, blockRow, blockCol]
  const candidates: Array<{ tR: number; tC: number; bR: number; bC: number }> = [
    { tR: R - 2, tC: C - 1, bR: R - 1, bC: C },
    { tR: R - 2, tC: C + 1, bR: R - 1, bC: C },
    { tR: R + 2, tC: C - 1, bR: R + 1, bC: C },
    { tR: R + 2, tC: C + 1, bR: R + 1, bC: C },
    { tR: R - 1, tC: C - 2, bR: R, bC: C - 1 },
    { tR: R + 1, tC: C - 2, bR: R, bC: C - 1 },
    { tR: R - 1, tC: C + 2, bR: R, bC: C + 1 },
    { tR: R + 1, tC: C + 2, bR: R, bC: C + 1 },
  ];

  const moves: Move[] = [];

  for (const { tR, tC, bR, bC } of candidates) {
    // Target must be on the board
    if (tR < 0 || tR > 9 || tC < 0 || tC > 8) {
      continue;
    }

    // Blocking leg must be empty
    if (board[bR][bC] !== null) {
      continue;
    }

    // Target must be empty or contain an opponent's piece
    const target = board[tR][tC];
    if (target !== null && target.color === color) {
      continue;
    }

    moves.push({
      from: { row: R, col: C },
      to: { row: tR, col: tC },
    });
  }

  return moves;
}