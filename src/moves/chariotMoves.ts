// bloom-deps:
import { Board, Position, Color, Move } from '../types';

export function getChariotMoves(board: Board, pos: Position, color: Color): Move[] {
  if (
    pos.row < 0 || pos.row > 9 ||
    pos.col < 0 || pos.col > 8
  ) {
    return [];
  }

  const piece = board[pos.row][pos.col];
  if (!piece || piece.type !== 'chariot' || piece.color !== color) {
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
      const newRow = pos.row + dr * n;
      const newCol = pos.col + dc * n;

      if (newRow < 0 || newRow > 9 || newCol < 0 || newCol > 8) {
        break;
      }

      const target = board[newRow][newCol];

      if (target === null) {
        moves.push({ from: { row: pos.row, col: pos.col }, to: { row: newRow, col: newCol } });
        n++;
      } else if (target.color !== color) {
        moves.push({ from: { row: pos.row, col: pos.col }, to: { row: newRow, col: newCol } });
        break;
      } else {
        break;
      }
    }
  }

  return moves;
}