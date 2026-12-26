// bloom-deps:
import { Board, Position, Color, Move } from '../types';

export function getGeneralMoves(board: Board, pos: Position, color: Color): Move[] {
  const { row, col } = pos;

  // Validate pos bounds
  if (row < 0 || row > 9 || col < 0 || col > 8) {
    return [];
  }

  // Validate piece at pos
  const piece = board[row][col];
  if (piece === null || piece.type !== 'general' || piece.color !== color) {
    return [];
  }

  // Palace bounds
  const palaceRowMin = color === 'red' ? 7 : 0;
  const palaceRowMax = color === 'red' ? 9 : 2;
  const palaceColMin = 3;
  const palaceColMax = 5;

  // Orthogonal directions: up, down, left, right
  const directions = [
    { dr: -1, dc: 0 },
    { dr: 1, dc: 0 },
    { dr: 0, dc: -1 },
    { dr: 0, dc: 1 },
  ];

  const moves: Move[] = [];

  for (const { dr, dc } of directions) {
    const toRow = row + dr;
    const toCol = col + dc;

    // Check board bounds
    if (toRow < 0 || toRow > 9 || toCol < 0 || toCol > 8) {
      continue;
    }

    // Check palace bounds
    if (toRow < palaceRowMin || toRow > palaceRowMax || toCol < palaceColMin || toCol > palaceColMax) {
      continue;
    }

    // Check target square: must be empty or occupied by opponent
    const target = board[toRow][toCol];
    if (target !== null && target.color === color) {
      continue;
    }

    moves.push({
      from: { row, col },
      to: { row: toRow, col: toCol },
    });
  }

  return moves;
}