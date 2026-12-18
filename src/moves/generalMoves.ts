// bloom-deps:
import { Piece, Position, Move } from '../types';

export function getGeneralMoves(board: (Piece | null)[][], pos: Position): Move[] {
  if (pos.row < 0 || pos.row > 9 || pos.col < 0 || pos.col > 8) {
    return [];
  }

  const piece = board[pos.row][pos.col];

  if (piece === null || piece.type !== 'general') {
    return [];
  }

  const color = piece.color;

  const palaceRowMin = color === 'red' ? 7 : 0;
  const palaceRowMax = color === 'red' ? 9 : 2;
  const palaceColMin = 3;
  const palaceColMax = 5;

  const directions: [number, number][] = [
    [-1, 0],
    [1, 0],
    [0, -1],
    [0, 1],
  ];

  const moves: Move[] = [];

  for (const [dr, dc] of directions) {
    const tR = pos.row + dr;
    const tC = pos.col + dc;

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