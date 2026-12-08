// bloom-deps:
import { Board, Position, Color, Move } from '../types';
import { isInBounds } from '../utils/isInBounds';

export function getKnightMoves(board: Board, position: Position, color: Color): Move[] {
  const offsets: [number, number][] = [
    [-2, -1], [-2, 1],
    [-1, -2], [-1, 2],
    [1, -2],  [1, 2],
    [2, -1],  [2, 1]
  ];

  const moves: Move[] = [];

  for (const [rowOffset, colOffset] of offsets) {
    const toRow = position.row + rowOffset;
    const toCol = position.col + colOffset;

    if (!isInBounds(toRow, toCol)) {
      continue;
    }

    const targetPiece = board[toRow][toCol];

    if (targetPiece !== null && targetPiece.color === color) {
      continue;
    }

    const move: Move = {
      from: { row: position.row, col: position.col },
      to: { row: toRow, col: toCol }
    };

    if (targetPiece !== null && targetPiece.color !== color) {
      move.capturedPiecePos = { row: toRow, col: toCol };
    }

    moves.push(move);
  }

  return moves;
}