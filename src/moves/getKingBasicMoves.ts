// bloom-deps:
import { BoardState, Square, Move, PieceType } from '../types';
import { isInBounds } from '../utils/isInBounds';

export function getKingBasicMoves(board: BoardState, square: Square): Move[] {
  if (!isInBounds(square.row, square.col)) {
    throw new Error(`Square (${square.row}, ${square.col}) is out of bounds`);
  }

  const piece = board.board[square.row][square.col];

  if (piece === null || piece === undefined) {
    throw new Error(`No piece at square (${square.row}, ${square.col})`);
  }

  if (piece.type !== PieceType.King) {
    throw new Error(`Piece at (${square.row}, ${square.col}) is not a King`);
  }

  if (piece.color !== board.activeColor) {
    throw new Error(
      `King at (${square.row}, ${square.col}) color (${piece.color}) does not match active color (${board.activeColor})`
    );
  }

  const directions = [
    { rowDelta: -1, colDelta: -1 },
    { rowDelta: -1, colDelta:  0 },
    { rowDelta: -1, colDelta:  1 },
    { rowDelta:  0, colDelta: -1 },
    { rowDelta:  0, colDelta:  1 },
    { rowDelta:  1, colDelta: -1 },
    { rowDelta:  1, colDelta:  0 },
    { rowDelta:  1, colDelta:  1 },
  ];

  const moves: Move[] = [];

  for (const { rowDelta, colDelta } of directions) {
    const targetRow = square.row + rowDelta;
    const targetCol = square.col + colDelta;

    if (!isInBounds(targetRow, targetCol)) {
      continue;
    }

    const targetPiece = board.board[targetRow][targetCol];

    if (targetPiece !== null && targetPiece !== undefined && targetPiece.color === piece.color) {
      continue;
    }

    const isCapture = targetPiece !== null && targetPiece !== undefined && targetPiece.color !== piece.color;

    const move: Move = {
      from: { row: square.row, col: square.col },
      to: { row: targetRow, col: targetCol },
    };

    if (isCapture) {
      move.capture = true;
    }

    moves.push(move);
  }

  return moves;
}