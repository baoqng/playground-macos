// bloom-deps:
import { Board, Position, Move } from '../types';

export function getAdvisorMoves(board: Board, pos: Position): Move[] {
  const piece = board[pos.row][pos.col];

  if (piece === null || piece.type !== 'advisor') {
    return [];
  }

  const color = piece.color;
  const moves: Move[] = [];

  const diagonalOffsets = [
    [-1, -1],
    [-1, +1],
    [+1, -1],
    [+1, +1],
  ];

  for (const [dR, dC] of diagonalOffsets) {
    const tR = pos.row + dR;
    const tC = pos.col + dC;

    // Check palace bounds
    if (color === 'red') {
      if (tR < 7 || tR > 9 || tC < 3 || tC > 5) {
        continue;
      }
    } else {
      // black
      if (tR < 0 || tR > 2 || tC < 3 || tC > 5) {
        continue;
      }
    }

    // Check target cell
    const target = board[tR][tC];
    if (target !== null && target.color === color) {
      continue;
    }

    moves.push({
      from: pos,
      to: { row: tR, col: tC },
    });
  }

  return moves;
}