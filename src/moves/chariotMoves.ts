// bloom-deps:
import { Board, Position, Color, Move } from '../types';

export function getChariotMoves(board: Board, pos: Position, color: Color): Move[] {
  const { row, col } = pos;

  if (row < 0 || row > 9 || col < 0 || col > 8) {
    return [];
  }

  const piece = board[row][col];
  if (piece === null) {
    return [];
  }
  if (piece.type !== 'chariot') {
    return [];
  }
  if (piece.color !== color) {
    return [];
  }

  const moves: Move[] = [];

  const directions: [number, number][] = [
    [-1, 0],
    [1, 0],
    [0, -1],
    [0, 1],
  ];

  for (const [dr, dc] of directions) {
    let n = 1;
    while (true) {
      const newRow = row + dr * n;
      const newCol = col + dc * n;

      if (newRow < 0 || newRow > 9 || newCol < 0 || newCol > 8) {
        break;
      }

      const target = board[newRow][newCol];

      if (target === null) {
        moves.push({ from: pos, to: { row: newRow, col: newCol } });
        n++;
        continue;
      }

      if (target.color !== color) {
        moves.push({ from: pos, to: { row: newRow, col: newCol } });
      }

      break;
    }
  }

  return moves;
}