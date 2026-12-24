// bloom-deps:
import { Piece, Color, Move } from '../types';

export function getSoldierMoves(
  board: (Piece | null)[][],
  row: number,
  col: number,
  color: Color
): Move[] {
  // Validate bounds
  if (row < 0 || row > 9 || col < 0 || col > 8) {
    return [];
  }

  // Validate piece at position
  const piece = board[row][col];
  if (!piece || piece.type !== 'soldier' || piece.color !== color) {
    return [];
  }

  const moves: Move[] = [];
  const from = { row, col };
  const oppositeColor: Color = color === 'red' ? 'black' : 'red';

  const tryAdd = (tRow: number, tCol: number) => {
    if (tRow < 0 || tRow > 9 || tCol < 0 || tCol > 8) return;
    const target = board[tRow][tCol];
    if (target === null || target.color === oppositeColor) {
      moves.push({ from, to: { row: tRow, col: tCol } });
    }
  };

  if (color === 'red') {
    // Forward: row decreasing
    tryAdd(row - 1, col);
    // Crossed river if row <= 4
    if (row <= 4) {
      tryAdd(row, col - 1);
      tryAdd(row, col + 1);
    }
  } else {
    // Black: forward = row increasing
    tryAdd(row + 1, col);
    // Crossed river if row >= 5
    if (row >= 5) {
      tryAdd(row, col - 1);
      tryAdd(row, col + 1);
    }
  }

  return moves;
}