// bloom-deps:
import { Board, Position } from '../types';

export function getAdvisorMoves(board: Board, pos: Position): Position[] {
  const piece = board[pos.row][pos.col];
  if (piece === null) {
    return [];
  }

  const color = piece.color;
  const diagonalOffsets: [number, number][] = [[-1, -1], [-1, 1], [1, -1], [1, 1]];

  const palaceRowMin = color === 'red' ? 7 : 0;
  const palaceRowMax = color === 'red' ? 9 : 2;
  const palaceColMin = 3;
  const palaceColMax = 5;

  const moves: Position[] = [];

  for (const [dr, dc] of diagonalOffsets) {
    const newRow = pos.row + dr;
    const newCol = pos.col + dc;

    if (newRow < palaceRowMin || newRow > palaceRowMax) continue;
    if (newCol < palaceColMin || newCol > palaceColMax) continue;
    if (newRow < 0 || newRow > 9 || newCol < 0 || newCol > 8) continue;

    const target = board[newRow][newCol];
    if (target === null || target.color !== color) {
      moves.push({ row: newRow, col: newCol });
    }
  }

  return moves;
}