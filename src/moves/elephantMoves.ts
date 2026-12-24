// bloom-deps:
import { Board, Position, Move } from '../types';

export function getElephantMoves(board: Board, pos: Position): Move[] {
  const piece = board[pos.row][pos.col];

  if (!piece || piece.type !== 'elephant') {
    return [];
  }

  const color = piece.color;
  const { row: R, col: C } = pos;

  const directions = [
    { dr: -2, dc: -2, eyeDr: -1, eyeDc: -1 },
    { dr: -2, dc: +2, eyeDr: -1, eyeDc: +1 },
    { dr: +2, dc: -2, eyeDr: +1, eyeDc: -1 },
    { dr: +2, dc: +2, eyeDr: +1, eyeDc: +1 },
  ];

  const moves: Move[] = [];

  for (const { dr, dc, eyeDr, eyeDc } of directions) {
    const tR = R + dr;
    const tC = C + dc;
    const eR = R + eyeDr;
    const eC = C + eyeDc;

    // Check board bounds for destination
    if (tR < 0 || tR > 9 || tC < 0 || tC > 8) {
      continue;
    }

    // River constraint
    if (color === 'red' && tR < 5) {
      continue;
    }
    if (color === 'black' && tR > 4) {
      continue;
    }

    // Check eye cell is within bounds and not blocked
    if (eR < 0 || eR > 9 || eC < 0 || eC > 8) {
      continue;
    }
    if (board[eR][eC] !== null) {
      continue;
    }

    // Check destination: must be empty or enemy
    const target = board[tR][tC];
    if (target !== null && target.color === color) {
      continue;
    }

    const move: Move & { captured?: typeof target } = {
      from: { row: R, col: C },
      to: { row: tR, col: tC },
      captured: target !== null ? target : null,
    } as any;

    moves.push(move);
  }

  return moves;
}