// bloom-deps:
import { BoardGrid, Position, Color } from '../types';

export function getElephantMoves(board: BoardGrid, pos: Position, color: Color): Position[] {
  const { row, col } = pos;

  if (row < 0 || row > 9 || col < 0 || col > 8) {
    return [];
  }

  const candidates: Array<{ dest: Position; eye: Position }> = [
    { dest: { row: row - 2, col: col - 2 }, eye: { row: row - 1, col: col - 1 } },
    { dest: { row: row - 2, col: col + 2 }, eye: { row: row - 1, col: col + 1 } },
    { dest: { row: row + 2, col: col - 2 }, eye: { row: row + 1, col: col - 1 } },
    { dest: { row: row + 2, col: col + 2 }, eye: { row: row + 1, col: col + 1 } },
  ];

  const result: Position[] = [];

  for (const { dest, eye } of candidates) {
    const { row: dr, col: dc } = dest;
    const { row: er, col: ec } = eye;

    if (dr < 0 || dr > 9 || dc < 0 || dc > 8) {
      continue;
    }

    if (color === 'red' && dr < 5) {
      continue;
    }
    if (color === 'black' && dr > 4) {
      continue;
    }

    if (board[er][ec] !== null) {
      continue;
    }

    const destPiece = board[dr][dc];
    if (destPiece !== null && destPiece.color === color) {
      continue;
    }

    result.push({ row: dr, col: dc });
  }

  return result;
}