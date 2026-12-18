// bloom-deps:
import { Board, Position, Move, RED_RIVER_MAX, BLACK_RIVER_MIN } from '../types';

export function getElephantMoves(board: Board, pos: Position): Move[] {
  const { row, col } = pos;

  if (
    row < 0 || row > 9 ||
    col < 0 || col > 8 ||
    board[row] == null ||
    board[row][col] == null
  ) {
    return [];
  }

  const piece = board[row][col];
  if (piece === null || piece.type !== 'elephant') {
    return [];
  }

  const color = piece.color;

  const offsets: Array<{ dR: number; dC: number; eR: number; eC: number }> = [
    { dR: -2, dC: -2, eR: -1, eC: -1 },
    { dR: -2, dC: +2, eR: -1, eC: +1 },
    { dR: +2, dC: -2, eR: +1, eC: -1 },
    { dR: +2, dC: +2, eR: +1, eC: +1 },
  ];

  const moves: Move[] = [];

  for (const { dR, dC, eR, eC } of offsets) {
    const tR = row + dR;
    const tC = col + dC;
    const eyeR = row + eR;
    const eyeC = col + eC;

    if (tR < 0 || tR > 9 || tC < 0 || tC > 8) {
      continue;
    }

    if (color === 'red' && tR > RED_RIVER_MAX) {
      continue;
    }
    if (color === 'black' && tR < BLACK_RIVER_MIN) {
      continue;
    }

    if (board[eyeR] == null || board[eyeR][eyeC] !== null) {
      continue;
    }

    const targetPiece = board[tR][tC];
    if (targetPiece !== null && targetPiece.color === color) {
      continue;
    }

    moves.push({
      from: { row, col },
      to: { row: tR, col: tC },
    });
  }

  return moves;
}