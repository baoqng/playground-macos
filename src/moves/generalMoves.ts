// bloom-deps:
import { Move, Position, Piece } from '../types';

export function getGeneralMoves(board: (Piece | null)[][], pos: Position): Move[] {
  const { row, col } = pos;

  // Validate bounds
  if (row < 0 || row >= 10 || col < 0 || col >= 9) {
    return [];
  }

  const piece = board[row][col];

  // Validate piece exists and is a general
  if (piece === null || piece.type !== 'general') {
    return [];
  }

  const color = piece.color;

  // Determine palace bounds
  const palaceRowMin = color === 'black' ? 0 : 7;
  const palaceRowMax = color === 'black' ? 2 : 9;
  const palaceColMin = 3;
  const palaceColMax = 5;

  // Orthogonal directions: up, down, left, right
  const directions: [number, number][] = [
    [-1, 0],
    [1, 0],
    [0, -1],
    [0, 1],
  ];

  const moves: Move[] = [];

  for (const [dr, dc] of directions) {
    const toRow = row + dr;
    const toCol = col + dc;

    // Check board bounds
    if (toRow < 0 || toRow >= 10 || toCol < 0 || toCol >= 9) {
      continue;
    }

    // Check palace confinement
    if (toRow < palaceRowMin || toRow > palaceRowMax || toCol < palaceColMin || toCol > palaceColMax) {
      continue;
    }

    // Check not occupied by friendly piece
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