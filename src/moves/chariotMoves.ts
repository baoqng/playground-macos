// bloom-deps:
import { BoardType, Position, Color, Move } from '../types';

export function getChariotMoves(board: BoardType, pos: Position, color: Color): Move[] {
  if (pos == null) return [];
  if (!board || !board[pos.row] || board[pos.row][pos.col] == null) return [];
  const piece = board[pos.row][pos.col];
  if (!piece || piece.type !== 'chariot') return [];

  const moves: Move[] = [];

  const directions: [number, number][] = [
    [-1, 0], // up
    [1, 0],  // down
    [0, -1], // left
    [0, 1],  // right
  ];

  for (const [dRow, dCol] of directions) {
    let n = 1;
    while (true) {
      const targetRow = pos.row + dRow * n;
      const targetCol = pos.col + dCol * n;

      if (targetRow < 0 || targetRow > 9 || targetCol < 0 || targetCol > 8) {
        break;
      }

      const target = board[targetRow][targetCol];

      if (target === null) {
        moves.push({ from: pos, to: { row: targetRow, col: targetCol } });
        n++;
      } else if (target.color !== color) {
        moves.push({ from: pos, to: { row: targetRow, col: targetCol } });
        break;
      } else {
        break;
      }
    }
  }

  return moves;
}