// bloom-deps:
import { Move, Position, Piece } from '../types';

export function getSoldierMoves(board: (Piece | null)[][], pos: Position): Move[] {
  const { row, col } = pos;

  // Validate bounds
  if (row < 0 || row > 9 || col < 0 || col > 8) {
    return [];
  }

  // Validate board dimensions
  if (!board[row]) {
    return [];
  }

  const piece = board[row][col];

  // Validate piece exists and is a soldier
  if (piece === null || piece === undefined || piece.type !== 'soldier') {
    return [];
  }

  const color = piece.color;
  const moves: Move[] = [];

  // Determine candidate target squares based on color and river crossing
  const candidates: { r: number; c: number }[] = [];

  if (color === 'black') {
    // Black moves forward = increasing row
    // Forward move always available
    candidates.push({ r: row + 1, c: col });

    // Has crossed river if row >= 5
    if (row >= 5) {
      // Sideways moves
      candidates.push({ r: row, c: col - 1 });
      candidates.push({ r: row, c: col + 1 });
    }
  } else {
    // Red moves forward = decreasing row
    // Forward move always available
    candidates.push({ r: row - 1, c: col });

    // Has crossed river if row <= 4
    if (row <= 4) {
      // Sideways moves
      candidates.push({ r: row, c: col - 1 });
      candidates.push({ r: row, c: col + 1 });
    }
  }

  // Filter candidates: within bounds, not occupied by friendly piece
  for (const { r, c } of candidates) {
    if (r < 0 || r > 9 || c < 0 || c > 8) {
      continue;
    }

    const target = board[r][c];

    if (target === null || target === undefined) {
      // Empty square — allowed
      moves.push({ from: { row, col }, to: { row: r, col: c } });
    } else if (target.color !== color) {
      // Enemy piece — capture allowed
      moves.push({ from: { row, col }, to: { row: r, col: c } });
    }
    // Friendly piece — excluded
  }

  return moves;
}