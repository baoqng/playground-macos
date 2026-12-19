// bloom-deps:
import { Piece, Color } from '../types';
import { findGeneral } from './findGeneral';
import { getPseudoLegalMoves } from '../moves/pseudoLegalMoves';

export function isInCheck(board: (Piece | null)[][], color: Color): boolean {
  const generalPos = findGeneral(board, color);
  if (generalPos === null) {
    return false;
  }

  const opponentColor: Color = color === 'red' ? 'black' : 'red';

  for (let row = 0; row < board.length; row++) {
    const boardRow = board[row];
    if (!boardRow) continue;
    for (let col = 0; col < boardRow.length; col++) {
      const piece = boardRow[col];
      if (piece !== null && piece.color === opponentColor) {
        let moves: { row: number; col: number }[];
        try {
          moves = getPseudoLegalMoves(board, { row, col });
        } catch {
          moves = [];
        }
        for (const move of moves) {
          if (move.row === generalPos.row && move.col === generalPos.col) {
            return true;
          }
        }
      }
    }
  }

  const opponentGeneralPos = findGeneral(board, opponentColor);
  if (opponentGeneralPos !== null) {
    const rR = generalPos.row;
    const bR = opponentGeneralPos.row;
    const C = generalPos.col;

    if (C === opponentGeneralPos.col && rR !== bR) {
      const minRow = Math.min(rR, bR);
      const maxRow = Math.max(rR, bR);
      let allNull = true;
      for (let r = minRow + 1; r <= maxRow - 1; r++) {
        if (board[r] && board[r][C] !== null) {
          allNull = false;
          break;
        }
      }
      if (allNull) {
        return true;
      }
    }
  }

  return false;
}