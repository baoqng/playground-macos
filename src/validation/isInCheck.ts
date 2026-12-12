// bloom-deps:
import { BoardState, Color } from '../types';
import { findGeneral } from './findGeneral';
import { isFlyingGeneral } from './isFlyingGeneral';
import { generatePieceMoves } from '../moves/generatePieceMoves';

export function isInCheck(board: BoardState, color: Color): boolean {
  const generalPos = findGeneral(board, color);
  if (generalPos === null) {
    return false;
  }

  const opponent: Color = color === 'red' ? 'black' : 'red';

  for (let row = 0; row <= 9; row++) {
    for (let col = 0; col <= 8; col++) {
      const piece = board[row][col];
      if (piece !== null && piece.color === opponent) {
        const moves = generatePieceMoves(board, { row, col });
        for (const move of moves) {
          if (move.to.row === generalPos.row && move.to.col === generalPos.col) {
            return true;
          }
        }
      }
    }
  }

  if (isFlyingGeneral(board)) {
    return true;
  }

  return false;
}