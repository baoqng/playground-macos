// bloom-deps:
import { Board, Position, Move } from '../types';

export function getGeneralMoves(board: Board, pos: Position): Move[] {
  const piece = board[pos.row][pos.col];
  if (!piece || piece.type !== 'general') {
    return [];
  }

  const color = piece.color;
  const directions = [
    { dr: -1, dc: 0 },
    { dr: 1, dc: 0 },
    { dr: 0, dc: -1 },
    { dr: 0, dc: 1 },
  ];

  const moves: Move[] = [];

  for (const { dr, dc } of directions) {
    const tR = pos.row + dr;
    const tC = pos.col + dc;

    // Check palace bounds
    if (color === 'red') {
      if (tR < 7 || tR > 9 || tC < 3 || tC > 5) continue;
    } else {
      if (tR < 0 || tR > 2 || tC < 3 || tC > 5) continue;
    }

    const target = board[tR][tC];

    // Cannot capture own piece
    if (target && target.color === color) continue;

    moves.push({
      from: { row: pos.row, col: pos.col },
      to: { row: tR, col: tC },
      captured: target ?? null,
    });
  }

  return moves;
}