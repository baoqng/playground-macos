// bloom-deps:
import { Piece, Color, Move } from '../types';
import { getPseudoLegalMoves } from './pseudoLegalMoves';
import { isMoveLegal } from '../detection/isMoveLegal';

export function getAllLegalMoves(board: (Piece | null)[][], color: Color): Move[] {
  if (color !== 'red' && color !== 'black') {
    return [];
  }

  const legalMoves: Move[] = [];

  for (let r = 0; r <= 9; r++) {
    for (let c = 0; c <= 8; c++) {
      const piece = board[r][c];
      if (piece !== null && piece.color === color) {
        const pseudoMoves = getPseudoLegalMoves(board, { row: r, col: c });
        for (const move of pseudoMoves) {
          if (isMoveLegal(board, move)) {
            legalMoves.push(move);
          }
        }
      }
    }
  }

  return legalMoves;
}