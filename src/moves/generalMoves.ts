// bloom-deps:
import { Piece, Color, Move } from '../types';

export function getGeneralMoves(
  board: (Piece | null)[][],
  row: number,
  col: number,
  color: Color
): Move[] {
  // Out of bounds check
  if (row < 0 || row > 9 || col < 0 || col > 8) {
    return [];
  }

  // Check board cell validity
  const piece = board[row][col];
  if (piece === null || piece.type !== 'general' || piece.color !== color) {
    return [];
  }

  // Palace bounds
  const palaceRowMin = color === 'red' ? 7 : 0;
  const palaceRowMax = color === 'red' ? 9 : 2;
  const palaceColMin = 3;
  const palaceColMax = 5;

  const directions = [
    { dr: -1, dc: 0 },
    { dr: 1, dc: 0 },
    { dr: 0, dc: -1 },
    { dr: 0, dc: 1 },
  ];

  const moves: Move[] = [];

  for (const { dr, dc } of directions) {
    const tR = row + dr;
    const tC = col + dc;

    // Check palace bounds
    if (tR < palaceRowMin || tR > palaceRowMax || tC < palaceColMin || tC > palaceColMax) {
      continue;
    }

    // Check target cell
    const target = board[tR][tC];
    if (target === null || target.color !== color) {
      moves.push({
        from: { row, col },
        to: { row: tR, col: tC },
      });
    }
  }

  return moves;
}