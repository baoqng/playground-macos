// bloom-deps:
import { Board, Color, Move } from './types';
import { getPieceMoves } from './moves/getPieceMoves';
import { applyMove } from './applyMove';
import { isInCheck } from './isInCheck';

export function getAllLegalMoves(board: Board, color: Color): Move[] {
  const legalMoves: Move[] = [];

  for (let r = 0; r <= 9; r++) {
    for (let c = 0; c <= 8; c++) {
      const piece = board[r][c];
      if (piece === null || piece.color !== color) {
        continue;
      }

      const pseudoLegalMoves = getPieceMoves(board, { row: r, col: c });

      for (const move of pseudoLegalMoves) {
        const newBoard = applyMove(board, move);
        if (!isInCheck(newBoard, color)) {
          legalMoves.push(move);
        }
      }
    }
  }

  return legalMoves;
}