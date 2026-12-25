// bloom-deps:
import { Board, Position, Move } from '../types';

export function getSoldierMoves(board: Board, pos: Position): Move[] {
  const { row, col } = pos;

  // Check bounds
  if (row < 0 || row > 9 || col < 0 || col > 8) {
    return [];
  }

  const piece = board[row][col];

  // Check if cell is null or not a soldier
  if (piece === null || piece.type !== 'soldier') {
    return [];
  }

  const color = piece.color;
  const moves: Move[] = [];

  // Determine candidate offsets based on color and crossing status
  const candidates: [number, number][] = [];

  if (color === 'red') {
    // Red: forward is row - 1
    candidates.push([-1, 0]);
    // Crossed river: rows 0..4
    if (row <= 4) {
      candidates.push([0, -1]);
      candidates.push([0, 1]);
    }
  } else {
    // Black: forward is row + 1
    candidates.push([1, 0]);
    // Crossed river: rows 5..9
    if (row >= 5) {
      candidates.push([0, -1]);
      candidates.push([0, 1]);
    }
  }

  for (const [dr, dc] of candidates) {
    const tR = row + dr;
    const tC = col + dc;

    // Check target bounds
    if (tR < 0 || tR > 9 || tC < 0 || tC > 8) {
      continue;
    }

    const target = board[tR][tC];

    // Target must be empty or occupied by opposite color
    if (target !== null && target.color === color) {
      continue;
    }

    moves.push({
      from: { row, col },
      to: { row: tR, col: tC }
    });
  }

  return moves;
}