// bloom-deps:
import { Board, Position, Color, Move } from '../types';

export function getElephantMoves(board: Board, pos: Position, color: Color): Move[] {
  const piece = board[pos.row][pos.col];
  if (piece === null || piece.type !== 'elephant' || piece.color !== color) {
    return [];
  }

  const { row, col } = pos;
  const candidates = [
    { tR: row - 2, tC: col - 2, eR: row - 1, eC: col - 1 },
    { tR: row - 2, tC: col + 2, eR: row - 1, eC: col + 1 },
    { tR: row + 2, tC: col - 2, eR: row + 1, eC: col - 1 },
    { tR: row + 2, tC: col + 2, eR: row + 1, eC: col + 1 },
  ];

  const moves: Move[] = [];

  for (const { tR, tC, eR, eC } of candidates) {
    if (tR < 0 || tR > 9 || tC < 0 || tC > 8) {
      continue;
    }

    if (color === 'red' && (tR < 5 || tR > 9)) {
      continue;
    }
    if (color === 'black' && (tR < 0 || tR > 4)) {
      continue;
    }

    if (board[eR][eC] !== null) {
      continue;
    }

    const target = board[tR][tC];
    if (target !== null && target.color === color) {
      continue;
    }

    const move: Move = {
      from: { row: pos.row, col: pos.col },
      to: { row: tR, col: tC },
      captured: target !== null ? target : undefined,
    };

    moves.push(move);
  }

  return moves;
}