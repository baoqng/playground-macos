// bloom-deps:
import { Piece, Position, Move } from '../types';

export function getAdvisorMoves(board: (Piece | null)[][], pos: Position): Move[] {
  const { row, col } = pos;

  if (row < 0 || row > 9 || col < 0 || col > 8) {
    return [];
  }

  const piece = board[row][col];

  if (piece === null || piece.type !== 'advisor') {
    return [];
  }

  const color = piece.color;

  const palaceRowMin = color === 'red' ? 7 : 0;
  const palaceRowMax = color === 'red' ? 9 : 2;
  const palaceColMin = 3;
  const palaceColMax = 5;

  const deltas = [
    { dr: -1, dc: -1 },
    { dr: -1, dc: 1 },
    { dr: 1, dc: -1 },
    { dr: 1, dc: 1 },
  ];

  const moves: Move[] = [];

  for (const { dr, dc } of deltas) {
    const tR = row + dr;
    const tC = col + dc;

    if (tR < 0 || tR > 9 || tC < 0 || tC > 8) {
      continue;
    }

    if (tR < palaceRowMin || tR > palaceRowMax || tC < palaceColMin || tC > palaceColMax) {
      continue;
    }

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