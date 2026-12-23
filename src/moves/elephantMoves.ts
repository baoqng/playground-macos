// bloom-deps:
import { Board, Position } from '../types';

export function getElephantMoves(board: Board, pos: Position): Position[] {
  const { row, col } = pos;

  // If pos is out of bounds, return []
  if (row < 0 || row > 9 || col < 0 || col > 8) {
    return [];
  }

  const piece = board[row][col];

  // If board[pos.row][pos.col] is null or not an Elephant, return []
  if (!piece || piece.type !== 'elephant') {
    return [];
  }

  const color = piece.color;

  // Determine river boundary
  // Red: rows 5..9, Black: rows 0..4
  const isRed = color === 'red';

  // All four diagonal moves with their corresponding eye squares
  const moves: Array<{ dRow: number; dCol: number; eyeRow: number; eyeCol: number }> = [
    { dRow: -2, dCol: -2, eyeRow: row - 1, eyeCol: col - 1 },
    { dRow: -2, dCol: +2, eyeRow: row - 1, eyeCol: col + 1 },
    { dRow: +2, dCol: -2, eyeRow: row + 1, eyeCol: col - 1 },
    { dRow: +2, dCol: +2, eyeRow: row + 1, eyeCol: col + 1 },
  ];

  const result: Position[] = [];

  for (const { dRow, dCol, eyeRow, eyeCol } of moves) {
    const destRow = row + dRow;
    const destCol = col + dCol;

    // Check board bounds
    if (destRow < 0 || destRow > 9 || destCol < 0 || destCol > 8) {
      continue;
    }

    // Check river boundary
    if (isRed && destRow < 5) {
      continue;
    }
    if (!isRed && destRow > 4) {
      continue;
    }

    // Check eye square is within bounds (should always be if dest is valid, but be safe)
    if (eyeRow < 0 || eyeRow > 9 || eyeCol < 0 || eyeCol > 8) {
      continue;
    }

    // Check blocking eye: must be null
    if (board[eyeRow][eyeCol] !== null) {
      continue;
    }

    // Check destination: must be empty or contain an opponent's piece
    const destPiece = board[destRow][destCol];
    if (destPiece !== null && destPiece.color === color) {
      continue;
    }

    result.push({ row: destRow, col: destCol });
  }

  return result;
}