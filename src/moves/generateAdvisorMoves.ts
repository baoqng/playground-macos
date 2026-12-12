// bloom-deps:
import { BoardState, Position, Move } from '../types';
import { isInPalace } from '../validation/isInPalace';

export function generateAdvisorMoves(board: BoardState, pos: Position): Move[] {
  const piece = board[pos.row][pos.col];

  if (piece === null || piece.type !== 'advisor') {
    return [];
  }

  const moves: Move[] = [];

  const diagonals = [
    { row: pos.row + 1, col: pos.col + 1 },
    { row: pos.row + 1, col: pos.col - 1 },
    { row: pos.row - 1, col: pos.col + 1 },
    { row: pos.row - 1, col: pos.col - 1 },
  ];

  for (const target of diagonals) {
    if (!isInPalace(target, piece.color)) {
      continue;
    }

    const targetPiece = board[target.row][target.col];

    if (targetPiece !== null && targetPiece.color === piece.color) {
      continue;
    }

    const move: Move = {
      from: pos,
      to: target,
      captured: targetPiece !== null ? targetPiece : undefined,
    };

    moves.push(move);
  }

  return moves;
}