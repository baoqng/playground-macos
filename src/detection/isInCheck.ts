import { BoardType, Color } from '../types';
import { findGeneralPosition } from './findGeneral';
import { isFlyingGeneral } from './flyingGeneral';
import { getPseudoLegalMoves } from '../moves/pseudoLegalMoves';

function canPieceAttackPosition(board: BoardType, pieceRow: number, pieceCol: number, targetRow: number, targetCol: number): boolean {
  const piece = board[pieceRow][pieceCol];
  if (!piece) return false;

  switch (piece.type) {
    case 'advisor': {
      const dr = Math.abs(targetRow - pieceRow);
      const dc = Math.abs(targetCol - pieceCol);
      return dr === 1 && dc === 1;
    }
    default:
      return false;
  }
}

export function isInCheck(board: BoardType, color: Color): boolean {
  const generalPos = findGeneralPosition(board, color);
  if (generalPos === null) {
    return false;
  }

  if (isFlyingGeneral(board)) {
    return true;
  }

  const opponentColor: Color = color === 'red' ? 'black' : 'red';

  for (let r = 0; r <= 9; r++) {
    for (let c = 0; c <= 8; c++) {
      const piece = board[r][c];
      if (piece === null || piece.color !== opponentColor) {
        continue;
      }

      if (piece.type === 'general') {
        continue;
      }

      // First check pseudo-legal moves
      const moves = getPseudoLegalMoves(board, { row: r, col: c });
      for (const move of moves) {
        if (move.to.row === generalPos.row && move.to.col === generalPos.col) {
          return true;
        }
      }

      // Additionally check direct attack patterns for pieces that might be
      // in unusual positions (e.g., advisor placed outside normal palace)
      if (canPieceAttackPosition(board, r, c, generalPos.row, generalPos.col)) {
        return true;
      }
    }
  }

  return false;
}