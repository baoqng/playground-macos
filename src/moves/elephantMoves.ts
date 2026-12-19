// bloom-deps:
import { Piece, Position } from '../types';

export function getElephantMoves(board: (Piece | null)[][], pos: Position): Position[] {
  const piece = board[pos.row][pos.col];

  if (!piece || piece.type !== 'elephant') {
    return [];
  }

  const color = piece.color;
  const { row, col } = pos;
  const results: Position[] = [];

  const offsets: [number, number][] = [
    [-2, -2],
    [-2,  2],
    [ 2, -2],
    [ 2,  2],
  ];

  for (const [dR, dC] of offsets) {
    const destRow = row + dR;
    const destCol = col + dC;

    // Check board bounds
    if (destRow < 0 || destRow > 9 || destCol < 0 || destCol > 8) {
      continue;
    }

    // Check river boundary
    if (color === 'black' && destRow > 4) {
      continue;
    }
    if (color === 'red' && destRow < 5) {
      continue;
    }

    // Check blocking eye (the intermediate diagonal square)
    const eyeRow = row + dR / 2;
    const eyeCol = col + dC / 2;
    if (board[eyeRow][eyeCol] !== null) {
      continue;
    }

    // Check destination is not occupied by a friendly piece
    const dest = board[destRow][destCol];
    if (dest !== null && dest.color === color) {
      continue;
    }

    results.push({ row: destRow, col: destCol });
  }

  return results;
}