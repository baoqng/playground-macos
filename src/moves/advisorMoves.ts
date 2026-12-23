// bloom-deps:
import { Board, Position } from '../types';

export function getAdvisorMoves(board: Board, pos: Position): Position[] {
  // Validate pos bounds
  if (
    pos.row < 0 || pos.row > 9 ||
    pos.col < 0 || pos.col > 8
  ) {
    return [];
  }

  // Validate board dimensions
  if (!Array.isArray(board) || board.length !== 10) {
    return [];
  }
  for (let i = 0; i < 10; i++) {
    if (!Array.isArray(board[i]) || board[i].length !== 9) {
      return [];
    }
  }

  const piece = board[pos.row][pos.col];

  // Must be an advisor
  if (piece === null || piece.type !== 'advisor') {
    return [];
  }

  const color = piece.color;

  // Determine palace bounds based on color
  const palaceRowMin = color === 'red' ? 7 : 0;
  const palaceRowMax = color === 'red' ? 9 : 2;
  const palaceColMin = 3;
  const palaceColMax = 5;

  const directions = [
    { row: -1, col: -1 },
    { row: -1, col: 1 },
    { row: 1, col: -1 },
    { row: 1, col: 1 },
  ];

  const result: Position[] = [];

  for (const dir of directions) {
    const newRow = pos.row + dir.row;
    const newCol = pos.col + dir.col;

    // Must be within palace
    if (
      newRow < palaceRowMin || newRow > palaceRowMax ||
      newCol < palaceColMin || newCol > palaceColMax
    ) {
      continue;
    }

    const target = board[newRow][newCol];

    // Square must be empty or contain an opponent's piece
    if (target === null || target.color !== color) {
      result.push({ row: newRow, col: newCol });
    }
  }

  return result;
}