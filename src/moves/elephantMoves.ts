// bloom-deps:
import { Move, Position, Piece } from '../types';

export function getElephantMoves(board: (Piece | null)[][], pos: Position): Move[] {
  if (
    pos.row < 0 || pos.row > 9 ||
    pos.col < 0 || pos.col > 8
  ) {
    return [];
  }

  const piece = board[pos.row][pos.col];

  if (piece === null || piece.type !== 'elephant') {
    return [];
  }

  const color = piece.color;
  const moves: Move[] = [];

  const directions = [
    { dr: -2, dc: -2, eyeDr: -1, eyeDc: -1 },
    { dr: -2, dc: +2, eyeDr: -1, eyeDc: +1 },
    { dr: +2, dc: -2, eyeDr: +1, eyeDc: -1 },
    { dr: +2, dc: +2, eyeDr: +1, eyeDc: +1 },
  ];

  for (const { dr, dc, eyeDr, eyeDc } of directions) {
    const toRow = pos.row + dr;
    const toCol = pos.col + dc;

    // Bounds check
    if (toRow < 0 || toRow > 9 || toCol < 0 || toCol > 8) {
      continue;
    }

    // Territory (river confinement) check
    if (color === 'black' && toRow > 4) {
      continue;
    }
    if (color === 'red' && toRow < 5) {
      continue;
    }

    // Eye (blocking) check
    const eyeRow = pos.row + eyeDr;
    const eyeCol = pos.col + eyeDc;
    if (board[eyeRow][eyeCol] !== null) {
      continue;
    }

    // Destination occupancy check
    const dest = board[toRow][toCol];
    if (dest !== null && dest.color === color) {
      continue;
    }

    moves.push({
      from: { row: pos.row, col: pos.col },
      to: { row: toRow, col: toCol },
    });
  }

  return moves;
}