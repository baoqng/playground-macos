// bloom-deps:
import { Board, Position, Move } from '../types';

export function getElephantMoves(board: Board, pos: Position): Move[] {
  const { row, col } = pos;

  // Check bounds
  if (row < 0 || row > 9 || col < 0 || col > 8) {
    return [];
  }

  const piece = board[row][col];

  // Must be a non-null elephant
  if (!piece || piece.type !== 'elephant') {
    return [];
  }

  const color = piece.color;
  const moves: Move[] = [];

  // Four diagonal directions: (dr, dc)
  const directions: [number, number][] = [
    [-1, -1],
    [-1,  1],
    [ 1, -1],
    [ 1,  1],
  ];

  for (const [dr, dc] of directions) {
    const eyeRow = row + dr;
    const eyeCol = col + dc;
    const targetRow = row + 2 * dr;
    const targetCol = col + 2 * dc;

    // Check target is on the board
    if (targetRow < 0 || targetRow > 9 || targetCol < 0 || targetCol > 8) {
      continue;
    }

    // River constraint
    if (color === 'red' && targetRow < 5) {
      continue;
    }
    if (color === 'black' && targetRow > 4) {
      continue;
    }

    // Eye must be clear (eye is always within bounds if target is within bounds for elephant)
    // eyeRow = row + dr, eyeCol = col + dc
    // If target is in [0..9][0..8], eye is halfway, so it's within bounds too
    if (board[eyeRow][eyeCol] !== null) {
      continue;
    }

    // Target must be empty or occupied by opposite color
    const targetPiece = board[targetRow][targetCol];
    if (targetPiece !== null && targetPiece.color === color) {
      continue;
    }

    moves.push({
      from: { row, col },
      to: { row: targetRow, col: targetCol },
    });
  }

  return moves;
}