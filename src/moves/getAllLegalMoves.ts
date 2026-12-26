// bloom-deps:
import { Board, Color, Move } from '../types';
import { getPseudoLegalMoves } from './pseudoLegalMoves';
import { isMoveLegal } from './isMoveLegal';

export function getAllLegalMoves(board: Board, color: Color): Move[] {
  const legalMoves: Move[] = [];

  for (let r = 0; r <= 9; r++) {
    for (let c = 0; c <= 8; c++) {
      const piece = board[r][c];
      if (piece !== null && piece.color === color) {
        const pos = { row: r, col: c };
        const pseudoMoves = getPseudoLegalMoves(board, pos);
        for (const move of pseudoMoves) {
          if (isMoveLegal(board, move, color)) {
            legalMoves.push(move);
          }
        }
      }
    }
  }

  return legalMoves;
}