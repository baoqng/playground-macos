// bloom-deps:
import { Board, Position, Move } from '../types';

export function getAdvisorMoves(board: Board, pos: Position): Move[] {
  const piece = board[pos.row][pos.col];

  if (!piece || piece.type !== 'advisor') {
    return [];
  }

  const color = piece.color;
  const moves: Move[] = [];

  const diagonals = [
    { dr: -1, dc: -1 },
    { dr: -1, dc: 1 },
    { dr: 1, dc: -1 },
    { dr: 1, dc: 1 },
  ];

  for (const { dr, dc } of diagonals) {
    const tRow = pos.row + dr;
    const tCol = pos.col + dc;

    // Check palace bounds
    if (color === 'red') {
      if (tRow < 7 || tRow > 9 || tCol < 3 || tCol > 5) {
        continue;
      }
    } else {
      if (tRow < 0 || tRow > 2 || tCol < 3 || tCol > 5) {
        continue;
      }
    }

    const target = board[tRow][tCol];
    if (target === null || target.color !== color) {
      moves.push({
        from: { row: pos.row, col: pos.col },
        to: { row: tRow, col: tCol },
      });
    }
  }

  return moves;
}