// bloom-deps:
import { Board, Color, Move } from '../types';
import { generatePieceMoves } from '../moves/generatePieceMoves';
import { applyMove } from '../board/applyMove';
import { isInCheck } from './isInCheck';
import { isFlyingGeneral } from './isFlyingGeneral';

export function getAllLegalMoves(board: Board, color: Color): Move[] {
  const legalMoves: Move[] = [];

  for (let row = 0; row <= 9; row++) {
    for (let col = 0; col <= 8; col++) {
      const cell = board[row][col];
      if (cell === null || cell.color !== color) {
        continue;
      }

      const pseudoLegalMoves = generatePieceMoves(board, { row, col });

      for (const move of pseudoLegalMoves) {
        const newBoard = applyMove(board, move);

        if (isInCheck(newBoard, color)) {
          continue;
        }

        if (isFlyingGeneral(newBoard)) {
          continue;
        }

        legalMoves.push(move);
      }
    }
  }

  return legalMoves;
}