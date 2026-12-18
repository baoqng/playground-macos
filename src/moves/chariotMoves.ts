// bloom-deps:
import { Board, Position, Move } from '../types';

export function getChariotMoves(board: Board, pos: Position): Move[] {
  const piece = board[pos.row][pos.col];
  if (piece === null) {
    return [];
  }

  const moves: Move[] = [];
  const color = piece.color;

  const directions: [number, number][] = [
    [-1, 0], // up
    [1, 0],  // down
    [0, -1], // left
    [0, 1],  // right
  ];

  for (const [dR, dC] of directions) {
    let n = 1;
    while (true) {
      const newRow = pos.row + n * dR;
      const newCol = pos.col + n * dC;

      if (newRow < 0 || newRow > 9 || newCol < 0 || newCol > 8) {
        break;
      }

      const target = board[newRow][newCol];

      if (target === null) {
        moves.push({ from: { row: pos.row, col: pos.col }, to: { row: newRow, col: newCol } });
        n++;
        continue;
      }

      if (target.color !== color) {
        moves.push({ from: { row: pos.row, col: pos.col }, to: { row: newRow, col: newCol } });
      }

      break;
    }
  }

  return moves;
}