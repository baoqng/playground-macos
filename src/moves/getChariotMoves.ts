// bloom-deps:
import { Board, Position, Move } from '../types';

export function getChariotMoves(board: Board, pos: Position): Move[] {
  const { row, col } = pos;

  if (row < 0 || row > 9 || col < 0 || col > 8) {
    return [];
  }

  const piece = board[row][col];

  if (!piece || piece.type !== 'chariot') {
    return [];
  }

  const color = piece.color;
  const moves: Move[] = [];

  const directions = [
    { dr: -1, dc: 0 },
    { dr: 1, dc: 0 },
    { dr: 0, dc: -1 },
    { dr: 0, dc: 1 },
  ];

  for (const { dr, dc } of directions) {
    let n = 1;
    while (true) {
      const tR = row + dr * n;
      const tC = col + dc * n;

      if (tR < 0 || tR > 9 || tC < 0 || tC > 8) {
        break;
      }

      const target = board[tR][tC];

      if (target === null) {
        moves.push({ from: { row, col }, to: { row: tR, col: tC } });
        n++;
      } else if (target.color !== color) {
        moves.push({ from: { row, col }, to: { row: tR, col: tC } });
        break;
      } else {
        break;
      }
    }
  }

  return moves;
}