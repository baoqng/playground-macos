// bloom-deps:
import { Move, Position, Piece } from '../types';

export function getChariotMoves(board: (Piece | null)[][], pos: Position): Move[] {
  const { row, col } = pos;

  // Validate bounds
  if (row < 0 || row > 9 || col < 0 || col > 8) {
    return [];
  }

  // Validate piece exists and is a chariot
  const piece = board[row][col];
  if (piece === null || piece.type !== 'chariot') {
    return [];
  }

  const moves: Move[] = [];

  const directions = [
    { dr: -1, dc: 0 }, // up
    { dr: 1, dc: 0 },  // down
    { dr: 0, dc: -1 }, // left
    { dr: 0, dc: 1 },  // right
  ];

  for (const { dr, dc } of directions) {
    let r = row + dr;
    let c = col + dc;

    while (r >= 0 && r <= 9 && c >= 0 && c <= 8) {
      const target = board[r][c];

      if (target === null) {
        // Empty square: add move and continue
        moves.push({ from: { row, col }, to: { row: r, col: c } });
      } else if (target.color !== piece.color) {
        // Enemy piece: add capture move and stop
        moves.push({ from: { row, col }, to: { row: r, col: c } });
        break;
      } else {
        // Friendly piece: stop without adding
        break;
      }

      r += dr;
      c += dc;
    }
  }

  return moves;
}