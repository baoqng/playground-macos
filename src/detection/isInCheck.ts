// bloom-deps:
import { Board, Color } from '../types';
import { findGeneral } from './findGeneral';
import { getAllPieceMoves } from '../moves/getAllPieceMoves';

export function isInCheck(board: Board, color: Color): boolean {
  const generalPos = findGeneral(board, color);
  if (generalPos === null) {
    return false;
  }

  const opponentColor: Color = color === 'red' ? 'black' : 'red';

  for (let R = 0; R <= 9; R++) {
    for (let C = 0; C <= 8; C++) {
      const piece = board[R][C];
      if (piece !== null && piece.color === opponentColor) {
        const moves = getAllPieceMoves(board, { row: R, col: C });
        for (const move of moves) {
          if (move.to.row === generalPos.row && move.to.col === generalPos.col) {
            return true;
          }
        }
      }
    }
  }

  return false;
}