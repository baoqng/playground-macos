// bloom-deps:
import { Piece, Square, Color, Move } from '../types';

export function getBishopMoves(
  board: (Piece | null)[][],
  from: Square,
  color: Color
): Move[] {
  if (!Array.isArray(board) || board.length !== 8) {
    throw new Error('board must be an 8×8 array');
  }
  for (let r = 0; r < 8; r++) {
    if (!Array.isArray(board[r]) || board[r].length !== 8) {
      throw new Error('board must be an 8×8 array');
    }
    for (let c = 0; c < 8; c++) {
      const cell = board[r][c];
      if (cell !== null && (typeof cell !== 'object' || !('type' in cell) || !('color' in cell))) {
        throw new Error('each cell in board must be a Piece or null');
      }
    }
  }

  if (!Number.isInteger(from.row) || !Number.isInteger(from.col)) {
    throw new Error('from.row and from.col must be integers');
  }
  if (from.row < 0 || from.row > 7 || from.col < 0 || from.col > 7) {
    throw new Error('from.row and from.col must be in range [0, 7]');
  }

  const moves: Move[] = [];
  const directions: [number, number][] = [
    [+1, +1],
    [+1, -1],
    [-1, +1],
    [-1, -1],
  ];

  for (const [dr, dc] of directions) {
    let r = from.row + dr;
    let c = from.col + dc;

    while (r >= 0 && r <= 7 && c >= 0 && c <= 7) {
      const target = board[r][c];

      if (target === null) {
        moves.push({ from: { row: from.row, col: from.col }, to: { row: r, col: c } });
      } else if (target.color !== color) {
        moves.push({ from: { row: from.row, col: from.col }, to: { row: r, col: c } });
        break;
      } else {
        break;
      }

      r += dr;
      c += dc;
    }
  }

  return moves;
}