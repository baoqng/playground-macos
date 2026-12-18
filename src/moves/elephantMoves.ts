// bloom-deps:
import { Piece, Position, Move } from '../types';

export function getElephantMoves(board: (Piece | null)[][], pos: Position): Move[] {
  const { row, col } = pos;

  // Validate pos bounds
  if (row < 0 || row > 9 || col < 0 || col > 8) {
    return [];
  }

  // Validate piece at pos
  const piece = board[row][col];
  if (piece === null || piece.type !== 'elephant') {
    return [];
  }

  const elephant = piece;

  // Four diagonal offsets for elephant movement
  const offsets: Array<{ dr: number; dc: number; midDr: number; midDc: number }> = [
    { dr: -2, dc: -2, midDr: -1, midDc: -1 },
    { dr: -2, dc: +2, midDr: -1, midDc: +1 },
    { dr: +2, dc: -2, midDr: +1, midDc: -1 },
    { dr: +2, dc: +2, midDr: +1, midDc: +1 },
  ];

  const moves: Move[] = [];

  for (const { dr, dc, midDr, midDc } of offsets) {
    const tR = row + dr;
    const tC = col + dc;

    // Check board bounds for target
    if (tR < 0 || tR > 9 || tC < 0 || tC > 8) {
      continue;
    }

    // River restriction
    if (elephant.color === 'red' && tR < 5) {
      continue;
    }
    if (elephant.color === 'black' && tR > 4) {
      continue;
    }

    // Check blocking cell (elephant eye)
    const midR = row + midDr;
    const midC = col + midDc;
    if (board[midR][midC] !== null) {
      continue;
    }

    // Check target cell: must be empty or occupied by opponent
    const target = board[tR][tC];
    if (target !== null && target.color === elephant.color) {
      continue;
    }

    moves.push({
      from: { row, col },
      to: { row: tR, col: tC },
    });
  }

  return moves;
}