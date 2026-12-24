// bloom-deps:
import { Piece, Color, Move } from '../types';

export function getElephantMoves(
  board: (Piece | null)[][],
  row: number,
  col: number,
  color: Color
): Move[] {
  // Validate bounds
  if (row < 0 || row > 9 || col < 0 || col > 8) {
    return [];
  }

  // Validate piece
  const piece = board[row][col];
  if (!piece || piece.type !== 'elephant' || piece.color !== color) {
    return [];
  }

  const moves: Move[] = [];

  // Four diagonal candidates with their eye (blocking) cells
  const candidates = [
    { dR: -2, dC: -2, eyeR: row - 1, eyeC: col - 1 },
    { dR: -2, dC: +2, eyeR: row - 1, eyeC: col + 1 },
    { dR: +2, dC: -2, eyeR: row + 1, eyeC: col - 1 },
    { dR: +2, dC: +2, eyeR: row + 1, eyeC: col + 1 },
  ];

  for (const { dR, dC, eyeR, eyeC } of candidates) {
    const tR = row + dR;
    const tC = col + dC;

    // Check board bounds
    if (tR < 0 || tR > 9 || tC < 0 || tC > 8) {
      continue;
    }

    // Check river constraint
    if (color === 'red' && tR < 5) {
      continue;
    }
    if (color === 'black' && tR > 4) {
      continue;
    }

    // Check eye (blocking) cell is empty
    if (board[eyeR][eyeC] !== null) {
      continue;
    }

    // Check target cell: must be empty or occupied by opponent
    const target = board[tR][tC];
    if (target !== null && target.color === color) {
      continue;
    }

    moves.push({
      from: { row, col },
      to: { row: tR, col: tC },
    });
  }

  return moves;
}