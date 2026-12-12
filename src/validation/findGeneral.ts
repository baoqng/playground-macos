// bloom-deps:
import { BoardState, Color, Position } from '../types';

export function findGeneral(board: BoardState, color: Color): Position | null {
  const palaceRowStart = color === 'red' ? 0 : 7;
  const palaceRowEnd = color === 'red' ? 2 : 9;
  const palaceColStart = 3;
  const palaceColEnd = 5;

  for (let row = palaceRowStart; row <= palaceRowEnd; row++) {
    for (let col = palaceColStart; col <= palaceColEnd; col++) {
      const cell = board[row][col];
      if (cell !== null && cell.color === color && cell.type === 'general') {
        return { row, col };
      }
    }
  }

  for (let row = 0; row <= 9; row++) {
    for (let col = 0; col <= 8; col++) {
      const cell = board[row][col];
      if (cell !== null && cell.color === color && cell.type === 'general') {
        return { row, col };
      }
    }
  }

  return null;
}