// bloom-deps:
import { BoardState, Piece } from '../types';

const typeCode: Record<string, string> = {
  general: 'G',
  advisor: 'A',
  elephant: 'E',
  horse: 'H',
  chariot: 'C',
  cannon: 'N',
  soldier: 'S',
};

export function boardToString(board: BoardState): string {
  let result = '';
  for (let row = 0; row < 10; row++) {
    for (let col = 0; col < 9; col++) {
      const cell: Piece | null = board[row][col];
      if (cell === null) {
        result += '.';
      } else {
        const colorChar = cell.color === 'red' ? 'r' : 'b';
        const typeChar = typeCode[cell.type];
        result += colorChar + typeChar;
      }
    }
    result += '/';
  }
  return result;
}