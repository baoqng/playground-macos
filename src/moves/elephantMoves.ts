// bloom-deps:
import { Board, Position, Color, Move } from '../types';

export function getElephantMoves(board: Board, pos: Position, color: Color): Move[] {
  const { row, col } = pos;

  if (row < 0 || row > 9 || col < 0 || col > 8) {
    return [];
  }

  const piece = board[row][col];
  if (!piece || piece.type !== 'elephant' || piece.color !== color) {
    return [];
  }

  const directions: Array<{ dr: number; dc: number; eyeR: number; eyeC: number }> = [
    { dr: -2, dc: -2, eyeR: row - 1, eyeC: col - 1 },
    { dr: -2, dc: +2, eyeR: row - 1, eyeC: col + 1 },
    { dr: +2, dc: -2, eyeR: row + 1, eyeC: col - 1 },
    { dr: +2, dc: +2, eyeR: row + 1, eyeC: col + 1 },
  ];

  const moves: Move[] = [];

  for (const { dr, dc, eyeR, eyeC } of directions) {
    const tR = row + dr;
    const tC = col + dc;

    if (tR < 0 || tR > 9 || tC < 0 || tC > 8) {
      continue;
    }

    if (color === 'red' && tR < 5) {
      continue;
    }
    if (color === 'black' && tR > 4) {
      continue;
    }

    const eyeCell = board[eyeR][eyeC];
    if (eyeCell !== null) {
      continue;
    }

    const targetCell = board[tR][tC];
    if (targetCell !== null && targetCell.color === color) {
      continue;
    }

    moves.push({
      from: { row, col },
      to: { row: tR, col: tC },
    });
  }

  return moves;
}