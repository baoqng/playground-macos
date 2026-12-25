// bloom-deps:
import { Board, Position } from '../types';

export function getElephantMoves(board: Board, pos: Position): Position[] {
  const { row, col } = pos;

  // Validate position bounds
  if (row < 0 || row > 9 || col < 0 || col > 8) {
    return [];
  }

  // Validate piece is an elephant
  const piece = board[row][col];
  if (!piece || piece.type !== 'elephant') {
    return [];
  }

  const color = piece.color;

  // Define the four diagonal moves with their corresponding eye positions
  const moves = [
    { destRow: row - 2, destCol: col - 2, eyeRow: row - 1, eyeCol: col - 1 },
    { destRow: row - 2, destCol: col + 2, eyeRow: row - 1, eyeCol: col + 1 },
    { destRow: row + 2, destCol: col - 2, eyeRow: row + 1, eyeCol: col - 1 },
    { destRow: row + 2, destCol: col + 2, eyeRow: row + 1, eyeCol: col + 1 },
  ];

  const result: Position[] = [];

  for (const { destRow, destCol, eyeRow, eyeCol } of moves) {
    // Check destination is within board bounds
    if (destRow < 0 || destRow > 9 || destCol < 0 || destCol > 8) {
      continue;
    }

    // Check river constraint
    if (color === 'red' && destRow > 4) {
      continue;
    }
    if (color === 'black' && destRow < 5) {
      continue;
    }

    // Check eye is not blocked
    if (board[eyeRow][eyeCol] !== null) {
      continue;
    }

    // Check destination is empty or occupied by opponent
    const destPiece = board[destRow][destCol];
    if (destPiece !== null && destPiece.color === color) {
      continue;
    }

    result.push({ row: destRow, col: destCol });
  }

  return result;
}