// bloom-deps:
import { Piece, Position, Move } from '../types';

export function getChariotMoves(board: (Piece | null)[][], pos: Position): Move[] {
  const { row, col } = pos;

  if (row < 0 || row > 9 || col < 0 || col > 8) {
    return [];
  }

  const piece = board[row][col];

  if (piece === null || piece.type !== 'chariot') {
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
      const tR = row + dr * n;
      const tC = col + dc * n;

      if (tR < 0 || tR > 9 || tC < 0 || tC > 8) {
        break;
      }

      const target = board[tR][tC];

      if (target === null) {
        moves.push({ from: { row, col }, to: { row: tR, col: tC } });
        n++;
      } else if (target.color !== piece.color) {
        moves.push({ from: { row, col }, to: { row: tR, col: tC } });
        break;
      } else {
        break;
      }
    }
  }

  return moves;
}