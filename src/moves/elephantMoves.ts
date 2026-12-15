import { Board, Position, Color, Move } from '../types';

export function getElephantMoves(board: Board, pos: Position, color: Color): Move[] {
  const { row, col } = pos;

  // Validate bounds
  if (row < 0 || row > 9 || col < 0 || col > 8) {
    return [];
  }

  // Validate piece at position
  const piece = board[row]?.[col];
  if (!piece || piece.type !== 'elephant') {
    return [];
  }

  // Validate that the piece color matches the color parameter
  if (piece.color !== color) {
    return [];
  }

  // Define the four diagonal moves with their corresponding blocking positions
  const candidates: Array<{ tR: number; tC: number; bR: number; bC: number }> = [
    { tR: row - 2, tC: col - 2, bR: row - 1, bC: col - 1 },
    { tR: row - 2, tC: col + 2, bR: row - 1, bC: col + 1 },
    { tR: row + 2, tC: col - 2, bR: row + 1, bC: col - 1 },
    { tR: row + 2, tC: col + 2, bR: row + 1, bC: col + 1 },
  ];

  const moves: Move[] = [];

  for (const { tR, tC, bR, bC } of candidates) {
    // Check destination is in bounds
    if (tR < 0 || tR > 9 || tC < 0 || tC > 8) {
      continue;
    }

    // Check river boundary constraint
    if (color === 'red' && tR < 5) {
      continue;
    }
    if (color === 'black' && tR > 4) {
      continue;
    }

    // Check blocking position (elephant's eye)
    const blocker = board[bR]?.[bC];
    if (blocker !== null && blocker !== undefined) {
      continue;
    }

    // Check destination: must be empty or occupied by opponent
    const target = board[tR]?.[tC];
    if (target !== null && target !== undefined && target.color === color) {
      continue;
    }

    moves.push({
      from: { row, col },
      to: { row: tR, col: tC },
    });
  }

  return moves;
}