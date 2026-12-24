// bloom-deps:
import { Board, Position, Move } from '../types';

export function getGeneralMoves(board: Board, pos: Position): Move[] {
  const piece = board[pos.row][pos.col];

  if (piece === null || piece.type !== 'general') {
    return [];
  }

  const color = piece.color;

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
    const tR = pos.row + dr;
    const tC = pos.col + dc;

    if (tR < 0 || tR > 9 || tC < 0 || tC > 8) {
      continue;
    }

    if (tR < palaceRowMin || tR > palaceRowMax || tC < palaceColMin || tC > palaceColMax) {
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