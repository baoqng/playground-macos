// bloom-deps:
import { Board, Position, Color, Move } from '../types';
import { isInBounds } from '../utils/isInBounds';

export function getKingBasicMoves(board: Board, position: Position, color: Color): Move[] {
  const directions = [
    { rowDelta: -1, colDelta: -1 },
    { rowDelta: -1, colDelta: 0 },
    { rowDelta: -1, colDelta: 1 },
    { rowDelta: 0, colDelta: -1 },
    { rowDelta: 0, colDelta: 1 },
    { rowDelta: 1, colDelta: -1 },
    { rowDelta: 1, colDelta: 0 },
    { rowDelta: 1, colDelta: 1 },
  ];

  const moves: Move[] = [];

  for (const { rowDelta, colDelta } of directions) {
    const toRow = position.row + rowDelta;
    const toCol = position.col + colDelta;

    if (!isInBounds(toRow, toCol)) {
      continue;
    }

    const targetPiece = board[toRow][toCol];

    if (targetPiece !== null && targetPiece.color === color) {
      continue;
    }

    const to: Position = { row: toRow, col: toCol };

    const move: Move = {
      from: { row: position.row, col: position.col },
      to,
    };

    if (targetPiece !== null) {
      move.capturedPiecePos = { row: toRow, col: toCol };
    }

    moves.push(move);
  }

  return moves;
}