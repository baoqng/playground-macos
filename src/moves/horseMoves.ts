// bloom-deps:
import { Board, Position } from '../types';

export function getHorseMoves(board: Board, pos: Position): Position[] {
  const { row, col } = pos;

  // Validate pos bounds
  if (row < 0 || row > 9 || col < 0 || col > 8) {
    return [];
  }

  // Validate piece exists and is a horse
  const piece = board[row][col];
  if (piece === null || piece === undefined) {
    return [];
  }
  if (piece.type !== 'horse') {
    return [];
  }

  const horseColor = piece.color;

  // Define the 8 candidate moves as (legRowOffset, legColOffset, destRowOffset, destColOffset)
  const moves: Array<[number, number, number, number]> = [
    [+1,  0, +2, -1], // move 1
    [+1,  0, +2, +1], // move 2
    [-1,  0, -2, -1], // move 3
    [-1,  0, -2, +1], // move 4
    [ 0, +1, -1, +2], // move 5
    [ 0, +1, +1, +2], // move 6
    [ 0, -1, -1, -2], // move 7
    [ 0, -1, +1, -2], // move 8
  ];

  const result: Position[] = [];

  for (const [legRowOff, legColOff, destRowOff, destColOff] of moves) {
    const legRow = row + legRowOff;
    const legCol = col + legColOff;

    // If leg is out of bounds, treat as occupied (blocking)
    if (legRow < 0 || legRow > 9 || legCol < 0 || legCol > 8) {
      continue;
    }

    // If leg cell is occupied, block this move
    if (board[legRow][legCol] !== null) {
      continue;
    }

    const destRow = row + destRowOff;
    const destCol = col + destColOff;

    // Check destination bounds
    if (destRow < 0 || destRow > 9 || destCol < 0 || destCol > 8) {
      continue;
    }

    // Check destination: empty or opponent
    const destPiece = board[destRow][destCol];
    if (destPiece !== null && destPiece.color === horseColor) {
      continue;
    }

    result.push({ row: destRow, col: destCol });
  }

  return result;
}