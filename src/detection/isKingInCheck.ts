// bloom-deps:
import { BoardState, Color, PieceType } from '../types';
import { isSquareAttacked } from './isSquareAttacked';

export function isKingInCheck(board: BoardState, color: Color): boolean {
  if (color !== Color.White && color !== Color.Black) {
    throw new Error(`Invalid color parameter: ${color}`);
  }

  if (
    !board.board ||
    !Array.isArray(board.board) ||
    board.board.length !== 8 ||
    board.board.some((row) => !Array.isArray(row) || row.length !== 8)
  ) {
    throw new Error('board.board is not a valid 8x8 2D array structure');
  }

  let kingRow = -1;
  let kingCol = -1;
  let kingCount = 0;

  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 8; col++) {
      const piece = board.board[row][col];
      if (piece !== null && piece !== undefined && piece.type === PieceType.King && piece.color === color) {
        kingRow = row;
        kingCol = col;
        kingCount++;
      }
    }
  }

  if (kingCount !== 1) {
    throw new Error(
      `board.board must contain exactly one king of color ${color}, found ${kingCount}`
    );
  }

  const opponentColor = color === Color.White ? Color.Black : Color.White;

  return isSquareAttacked(board, { row: kingRow, col: kingCol }, opponentColor);
}