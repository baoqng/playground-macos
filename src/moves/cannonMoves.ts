// bloom-deps:
import { Board, Position, Move } from '../types';

export function getCannonMoves(board: Board, pos: Position): Move[] {
  const { row, col } = pos;

  // Validate board dimensions
  if (!board || board.length !== 10) return [];
  for (let r = 0; r < 10; r++) {
    if (!board[r] || board[r].length !== 9) return [];
  }

  // Validate pos bounds
  if (row < 0 || row > 9 || col < 0 || col > 8) return [];

  // Check piece at pos
  const piece = board[row][col];
  if (!piece || piece.type !== 'cannon') return [];

  const moves: Move[] = [];
  const from: Position = { row, col };

  const directions: [number, number][] = [
    [-1, 0], // up
    [1, 0],  // down
    [0, -1], // left
    [0, 1],  // right
  ];

  for (const [dr, dc] of directions) {
    let r = row + dr;
    let c = col + dc;
    let screenFound = false;

    while (r >= 0 && r <= 9 && c >= 0 && c <= 8) {
      const cell = board[r][c];

      if (!screenFound) {
        // Phase 1: before screen
        if (cell === null) {
          // Empty square: valid non-capture move
          moves.push({ from, to: { row: r, col: c } });
        } else {
          // Any piece becomes the screen
          screenFound = true;
        }
      } else {
        // Phase 2: after screen
        if (cell === null) {
          // Skip empty squares
        } else if (cell.color !== piece.color) {
          // Enemy piece: valid capture move, stop ray
          moves.push({ from, to: { row: r, col: c } });
          break;
        } else {
          // Friendly piece: stop ray
          break;
        }
      }

      r += dr;
      c += dc;
    }
  }

  return moves;
}