// bloom-deps:
import { Piece, Position } from '../types';

export function getHorseMoves(board: (Piece | null)[][], pos: Position): Position[] {
  const { row, col } = pos;

  // Guard: out of bounds
  if (row < 0 || row > 9 || col < 0 || col > 8) {
    return [];
  }

  // Guard: no piece at position
  const piece = board[row][col];
  if (piece === null) {
    return [];
  }

  // Guard: not a horse
  if (piece.type !== 'horse') {
    return [];
  }

  const color = piece.color;

  // Each entry: [destRowOffset, destColOffset, blockRowOffset, blockColOffset]
  const moves: [number, number, number, number][] = [
    [-2, -1, -1,  0],
    [-2, +1, -1,  0],
    [+2, -1, +1,  0],
    [+2, +1, +1,  0],
    [-1, -2,  0, -1],
    [-1, +2,  0, +1],
    [+1, -2,  0, -1],
    [+1, +2,  0, +1],
  ];

  const result: Position[] = [];

  for (const [dRow, dCol, bRow, bCol] of moves) {
    const blockRow = row + bRow;
    const blockCol = col + bCol;
    const destRow = row + dRow;
    const destCol = col + dCol;

    // Check blocking square is within bounds and not occupied
    if (blockRow < 0 || blockRow > 9 || blockCol < 0 || blockCol > 8) {
      continue;
    }
    if (board[blockRow][blockCol] !== null) {
      continue;
    }

    // Check destination is within bounds
    if (destRow < 0 || destRow > 9 || destCol < 0 || destCol > 8) {
      continue;
    }

    // Check destination is not occupied by a friendly piece
    const destPiece = board[destRow][destCol];
    if (destPiece !== null && destPiece.color === color) {
      continue;
    }

    result.push({ row: destRow, col: destCol });
  }

  return result;
}