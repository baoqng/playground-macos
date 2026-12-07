// bloom-deps:
import { GameState, Move } from '../types';
import { getPseudoLegalMoves } from './getPseudoLegalMoves';
import { isMoveLegal } from './isMoveLegal';

export function getAllLegalMoves(gameState: GameState): Move[] {
  const { board, currentTurn, enPassantTarget, castlingRights } = gameState;
  const legalMoves: Move[] = [];

  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 8; col++) {
      const piece = board[row][col];
      if (piece === null || piece.color !== currentTurn) {
        continue;
      }

      const position = { row, col };
      const pseudoLegalMoves = getPseudoLegalMoves(
        board,
        position,
        enPassantTarget,
        castlingRights
      );

      for (const move of pseudoLegalMoves) {
        if (isMoveLegal(board, move, enPassantTarget, castlingRights, currentTurn)) {
          legalMoves.push({ ...move });
        }
      }
    }
  }

  return legalMoves;
}