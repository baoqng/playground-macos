// bloom-deps:
import { BoardState, Position, Move } from '../types';
import { isOnBoard } from '../validation/isOnBoard';

export function generateHorseMoves(board: BoardState, pos: Position): Move[] {
  if (!board || !pos) return [];

  const piece = board[pos.row]?.[pos.col];
  if (!piece || piece.type !== 'horse') return [];

  const { row: R, col: C } = pos;
  const moves: Move[] = [];

  const potentialMoves: Array<{
    target: Position;
    blocker: Position;
  }> = [
    { target: { row: R - 2, col: C - 1 }, blocker: { row: R - 1, col: C } },
    { target: { row: R - 2, col: C + 1 }, blocker: { row: R - 1, col: C } },
    { target: { row: R + 2, col: C - 1 }, blocker: { row: R + 1, col: C } },
    { target: { row: R + 2, col: C + 1 }, blocker: { row: R + 1, col: C } },
    { target: { row: R - 1, col: C - 2 }, blocker: { row: R, col: C - 1 } },
    { target: { row: R - 1, col: C + 2 }, blocker: { row: R, col: C + 1 } },
    { target: { row: R + 1, col: C - 2 }, blocker: { row: R, col: C - 1 } },
    { target: { row: R + 1, col: C + 2 }, blocker: { row: R, col: C + 1 } },
  ];

  for (const { target, blocker } of potentialMoves) {
    const blockerPiece = board[blocker.row]?.[blocker.col];
    if (blockerPiece !== null && blockerPiece !== undefined) {
      continue;
    }

    if (!isOnBoard(target)) {
      continue;
    }

    const targetPiece = board[target.row]?.[target.col];

    if (targetPiece && targetPiece.color === piece.color) {
      continue;
    }

    const move: Move = {
      from: { row: R, col: C },
      to: { row: target.row, col: target.col },
    };

    if (targetPiece && targetPiece.color !== piece.color) {
      move.captured = targetPiece;
    }

    moves.push(move);
  }

  return moves;
}