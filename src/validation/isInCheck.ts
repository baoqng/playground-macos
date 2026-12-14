// bloom-deps:
import { Board, Color } from '../types';
import { findGeneral } from './findGeneral';
import { isFlyingGeneral } from './isFlyingGeneral';
import { generatePieceMoves } from '../moves/generatePieceMoves';

export function isInCheck(board: Board, color: Color): boolean {
  const generalPos = findGeneral(board, color);
  if (generalPos === null) {
    return false;
  }

  const opponentColor = color === Color.RED ? Color.BLACK : Color.RED;

  for (let row = 0; row <= 9; row++) {
    for (let col = 0; col <= 8; col++) {
      const cell = board[row][col];
      if (cell !== null && cell.color === opponentColor) {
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