// bloom-deps:
import { Piece, Move } from '../types';

export function applyMove(
  board: (Piece | null)[][],
  move: Move
): (Piece | null)[][] {
  // Deep copy the board
  const newBoard: (Piece | null)[][] = board.map(row =>
    row.map(cell =>
      cell === null ? null : { color: cell.color, type: cell.type }
    )
  );

  const fromPiece = board[move.from.row][move.from.col];

  if (fromPiece === null) {
    return newBoard;
  }

  // Move the piece
  newBoard[move.to.row][move.to.col] = { color: fromPiece.color, type: fromPiece.type };
  newBoard[move.from.row][move.from.col] = null;

  return newBoard;
}