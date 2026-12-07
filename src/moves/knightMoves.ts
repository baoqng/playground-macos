// bloom-deps:
import { BoardState, Move, Position } from '../types';
import { isInBounds } from '../utils/isInBounds';

export function getKnightMoves(board: BoardState, position: Position): Move[] {
  const { row, col } = position;
  const moves: Move[] = [];

  const piece = board[row]?.[col];
  if (!piece) {
    return moves;
  }

  const knightOffsets: [number, number][] = [
    [-2, -1],
    [-2, 1],
    [-1, -2],
    [-1, 2],
    [1, -2],
    [1, 2],
    [2, -1],
    [2, 1],
  ];

  for (const [rowOffset, colOffset] of knightOffsets) {
    const targetRow = row + rowOffset;
    const targetCol = col + colOffset;

    if (!isInBounds(targetRow, targetCol)) {
      continue;
    }

    const targetPiece = board[targetRow]?.[targetCol] ?? null;

    if (targetPiece !== null && targetPiece.color === piece.color) {
      continue;
    }

    const move: Move = {
      from: { row, col },
      to: { row: targetRow, col: targetCol },
    };

    moves.push(move);
  }

  return moves;
}