// bloom-deps:
import { Board, Position, Color, Move } from '../types';

export function getElephantMoves(board: Board, pos: Position, color: Color): Move[] {
  const { row, col } = pos;

  // Check bounds
  if (row < 0 || row > 9 || col < 0 || col > 8) {
    return [];
  }

  // Check that the piece at pos is an elephant of the given color
  const piece = board[row][col];
  if (!piece || piece.type !== 'elephant' || piece.color !== color) {
    return [];
  }

  // Four diagonal directions: [rowDelta, colDelta]
  const directions = [
    [-2, -2],
    [-2, +2],
    [+2, -2],
    [+2, +2],
  ];

  const moves: Move[] = [];

  for (const [dr, dc] of directions) {
    const targetRow = row + dr;
    const targetCol = col + dc;

    // Check target bounds
    if (targetRow < 0 || targetRow > 9 || targetCol < 0 || targetCol > 8) {
      continue;
    }

    // River confinement
    if (color === 'black' && targetRow > 4) {
      continue;
    }
    if (color === 'red' && targetRow < 5) {
      continue;
    }

    // Eye (blocking) square is at the midpoint
    const eyeRow = row + dr / 2;
    const eyeCol = col + dc / 2;

    // Eye must be in bounds (it always will be if target is in bounds, but check anyway)
    if (eyeRow < 0 || eyeRow > 9 || eyeCol < 0 || eyeCol > 8) {
      continue;
    }

    // Eye must not be occupied
    if (board[eyeRow][eyeCol] !== null) {
      continue;
    }

    // Target must be empty or contain an opponent's piece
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