// bloom-deps:
import { Board, Position, Color, Move } from '../types';

export function getAdvisorMoves(board: Board, pos: Position, color: Color): Move[] {
  const { row, col } = pos;

  // Return empty if pos is out of bounds
  if (row < 0 || row > 9 || col < 0 || col > 8) {
    return [];
  }

  // Return empty if cell is null or not an advisor
  const piece = board[row][col];
  if (piece === null || piece.type !== 'advisor') {
    return [];
  }

  const palaceRowMin = color === 'red' ? 7 : 0;
  const palaceRowMax = color === 'red' ? 9 : 2;
  const palaceColMin = 3;
  const palaceColMax = 5;

  const diagonalOffsets = [
    { dr: -1, dc: -1 },
    { dr: -1, dc: 1 },
    { dr: 1, dc: -1 },
    { dr: 1, dc: 1 },
  ];

  const moves: Move[] = [];

  for (const { dr, dc } of diagonalOffsets) {
    const toRow = row + dr;
    const toCol = col + dc;

    // Check board bounds
    if (toRow < 0 || toRow > 9 || toCol < 0 || toCol > 8) {
      continue;
    }

    // Check palace confinement
    if (
      toRow < palaceRowMin ||
      toRow > palaceRowMax ||
      toCol < palaceColMin ||
      toCol > palaceColMax
    ) {
      continue;
    }

    // Check target square: must be empty or contain an opponent's piece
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