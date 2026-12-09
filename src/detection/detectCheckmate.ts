import { Board, PieceColor, GameState } from '../types';
import { isKingInCheck } from './isKingInCheck';
import { getLegalMoves } from '../moves/getLegalMoves';

export function detectCheckmate(board: Board, color: PieceColor, state: GameState): boolean {
  if (!Array.isArray(board) || board.length !== 8) {
    throw new Error('board must be an 8×8 array');
  }
  for (let i = 0; i < 8; i++) {
    if (!Array.isArray(board[i]) || board[i].length !== 8) {
      throw new Error('board must be an 8×8 array');
    }
    for (let j = 0; j < 8; j++) {
      const cell = board[i][j];
      if (cell !== null && (typeof cell !== 'object' || !('type' in cell) || !('color' in cell))) {
        throw new Error('board[i][j] must be a Piece or null');
      }
    }
  }
  if (color !== 'white' && color !== 'black') {
    throw new Error('color must be "white" or "black"');
  }
  if (state == null || typeof state !== 'object') {
    throw new Error('state must be a valid GameState object');
  }

  if (!isKingInCheck(board, color)) {
    return false;
  }

  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 8; col++) {
      const piece = board[row][col];
      if (piece !== null && piece.color === color) {
        const moves = getLegalMoves(board, { row, col }, state);
        if (moves.length > 0) {
          return false;
        }
      }
    }
  }

  return true;
}