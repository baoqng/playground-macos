// bloom-deps:
import { Board, Position } from '../types';

export function getElephantMoves(board: Board, pos: Position): Position[] {
  const piece = board[pos.row][pos.col];

  if (piece === null || piece.type !== 'Elephant') {
    return [];
  }

  const color = piece.color;
  const offsets: [number, number][] = [
    [2, 2],
    [2, -2],
    [-2, 2],
    [-2, -2],
  ];

  const results: Position[] = [];

  for (const [dr, dc] of offsets) {
    const destRow = pos.row + dr;
    const destCol = pos.col + dc;

    // Check board bounds
    if (destRow < 0 || destRow > 9 || destCol < 0 || destCol > 8) {
      continue;
    }

    // Check river boundary
    if (color === 'red' && destRow < 5) {
      continue;
    }
    if (color === 'black' && destRow > 4) {
      continue;
    }

    // Check blocking eye (midpoint)
    const midRow = pos.row + dr / 2;
    const midCol = pos.col + dc / 2;
    if (board[midRow][midCol] !== null) {
      continue;
    }

    // Check destination: must be empty or opponent piece
    const destPiece = board[destRow][destCol];
    if (destPiece !== null && destPiece.color === color) {
      continue;
    }

    results.push({ row: destRow, col: destCol });
  }

  return results;
}