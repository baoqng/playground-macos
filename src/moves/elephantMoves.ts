// bloom-deps:
import { Board, Position, Move } from '../types';

export function getElephantMoves(board: Board, pos: Position): Move[] {
  const piece = board[pos.row][pos.col];

  if (piece === null || piece.type !== 'elephant') {
    return [];
  }

  const color = piece.color;
  const moves: Move[] = [];

  const diagonals = [
    { dr: -2, dc: -2, blockDr: -1, blockDc: -1 },
    { dr: -2, dc: +2, blockDr: -1, blockDc: +1 },
    { dr: +2, dc: -2, blockDr: +1, blockDc: -1 },
    { dr: +2, dc: +2, blockDr: +1, blockDc: +1 },
  ];

  for (const { dr, dc, blockDr, blockDc } of diagonals) {
    const tR = pos.row + dr;
    const tC = pos.col + dc;

    // Check board bounds
    if (tR < 0 || tR > 9 || tC < 0 || tC > 8) {
      continue;
    }

    // Check river boundary
    if (color === 'red' && (tR < 5 || tR > 9)) {
      continue;
    }
    if (color === 'black' && (tR < 0 || tR > 4)) {
      continue;
    }

    // Check blocking cell
    const blockR = pos.row + blockDr;
    const blockC = pos.col + blockDc;
    if (board[blockR][blockC] !== null) {
      continue;
    }

    // Check target cell
    const targetPiece = board[tR][tC];
    if (targetPiece !== null && targetPiece.color === color) {
      continue;
    }

    moves.push({
      from: { row: pos.row, col: pos.col },
      to: { row: tR, col: tC },
      captured: targetPiece ?? null,
    });
  }

  return moves;
}