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

  const deltas = [
    { dR: -2, dC: -2, eyeR: -1, eyeC: -1 },
    { dR: -2, dC: +2, eyeR: -1, eyeC: +1 },
    { dR: +2, dC: -2, eyeR: +1, eyeC: -1 },
    { dR: +2, dC: +2, eyeR: +1, eyeC: +1 },
  ];

  const moves: Move[] = [];

  for (const { dR, dC, eyeR, eyeC } of deltas) {
    const targetRow = row + dR;
    const targetCol = col + dC;
    const eyeRow = row + eyeR;
    const eyeCol = col + eyeC;

    if (targetRow < 0 || targetRow > 9 || targetCol < 0 || targetCol > 8) {
      continue;
    }

    if (color === 'red' && targetRow < 5) {
      continue;
    }
    if (color === 'black' && targetRow > 4) {
      continue;
    }

    if (board[eyeRow][eyeCol] !== null) {
      continue;
    }

    const targetCell = board[targetRow][targetCol];
    if (targetCell !== null && targetCell.color === color) {
      continue;
    }

    moves.push({
      from: { row, col },
      to: { row: targetRow, col: targetCol },
    });
  }

  return moves;
}