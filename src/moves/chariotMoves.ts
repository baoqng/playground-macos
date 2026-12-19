// bloom-deps:
import { Piece, Position } from '../types';

export function getChariotMoves(board: (Piece | null)[][], pos: Position): Position[] {
  const piece = board[pos.row][pos.col];

  if (!piece || piece.type !== 'chariot') {
    return [];
  }

  const moves: Position[] = [];
  const color = piece.color;

  const directions: [number, number][] = [
    [-1, 0], // up
    [1, 0],  // down
    [0, -1], // left
    [0, 1],  // right
  ];

  for (const [dr, dc] of directions) {
    let n = 1;
    while (true) {
      const newRow = pos.row + dr * n;
      const newCol = pos.col + dc * n;

      if (newRow < 0 || newRow > 9 || newCol < 0 || newCol > 8) {
        break;
      }

      const target = board[newRow][newCol];

      if (target === null) {
        moves.push({ row: newRow, col: newCol });
      } else if (target.color !== color) {
        moves.push({ row: newRow, col: newCol });
        break;
      } else {
        break;
      }

      n++;
    }
  }

  return moves;
}