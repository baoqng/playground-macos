// bloom-deps:
import { Board, Color } from '../types';
import { findGeneral } from '../moves/findGeneral';
import { getAllPseudoLegalMoves } from '../moves/allPseudoLegalMoves';

export function isInCheck(board: Board, color: Color): boolean {
  const generalPos = findGeneral(board, color);
  if (generalPos === null) {
    return false;
  }

  const opponentColor: Color = color === 'red' ? 'black' : 'red';
  const opponentMoves = getAllPseudoLegalMoves(board, opponentColor);

  return opponentMoves.some(
    (move) => move.to.row === generalPos.row && move.to.col === generalPos.col
  );
}