// bloom-deps:
import { Board, Position, Move } from '../types';

export function getElephantMoves(board: Board, pos: Position): Move[] {
  const piece = board[pos.row][pos.col];

  if (!piece || piece.type !== 'elephant') {
    return [];
  }

  const color = piece.color;
  const R = pos.row;
  const C = pos.col;

  const candidates: Array<{ toRow: number; toCol: number; blockRow: number; blockCol: number }> = [
    { toRow: R - 2, toCol: C - 2, blockRow: R - 1, blockCol: C - 1 },
    { toRow: R - 2, toCol: C + 2, blockRow: R - 1, blockCol: C + 1 },
    { toRow: R + 2, toCol: C - 2, blockRow: R + 1, blockCol: C - 1 },
    { toRow: R + 2, toCol: C + 2, blockRow: R + 1, blockCol: C + 1 },
  ];

  const moves: Move[] = [];

  for (const { toRow, toCol, blockRow, blockCol } of candidates) {
    // Check board bounds
    if (toRow < 0 || toRow > 9 || toCol < 0 || toCol > 8) {
      continue;
    }

    // River constraint
    if (color === 'red' && toRow < 5) {
      continue;
    }
    if (color === 'black' && toRow > 4) {
      continue;
    }

    // Check intervening square is empty
    if (board[blockRow][blockCol] !== null) {
      continue;
    }

    // Check destination: null or opposite color
    const target = board[toRow][toCol];
    if (target !== null && target.color === color) {
      continue;
    }

    moves.push({
      from: { row: R, col: C },
      to: { row: toRow, col: toCol },
    });
  }

  return moves;
}