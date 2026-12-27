// bloom-deps:
import { Move, Position, Piece } from '../types';

export function getCannonMoves(board: (Piece | null)[][], pos: Position): Move[] {
  if (
    pos == null ||
    pos.row == null ||
    pos.col == null ||
    pos.row < 0 || pos.row > 9 ||
    pos.col < 0 || pos.col > 8 ||
    !board ||
    !board[pos.row] ||
    board[pos.row][pos.col] == null ||
    board[pos.row][pos.col]!.type !== 'cannon'
  ) {
    return [];
  }

  const cannon = board[pos.row][pos.col]!;
  const moves: Move[] = [];

  const directions: [number, number][] = [
    [-1, 0], // up
    [1, 0],  // down
    [0, -1], // left
    [0, 1],  // right
  ];

  for (const [dr, dc] of directions) {
    let r = pos.row + dr;
    let c = pos.col + dc;
    let foundPlatform = false;

    while (r >= 0 && r <= 9 && c >= 0 && c <= 8) {
      const square = board[r][c];

      if (!foundPlatform) {
        if (square === null) {
          moves.push({ from: { row: pos.row, col: pos.col }, to: { row: r, col: c } });
        } else {
          foundPlatform = true;
        }
      } else {
        if (square !== null) {
          if (square.color !== cannon.color) {
            moves.push({ from: { row: pos.row, col: pos.col }, to: { row: r, col: c } });
          }
          break;
        }
      }

      r += dr;
      c += dc;
    }
  }

  return moves;
}