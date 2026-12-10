// bloom-deps:
import { Board, Color, GameState, Move, Position } from '../types';
import { getLegalMoves } from './getLegalMoves';

export function getAllLegalMoves(
  board: Board,
  color: Color,
  enPassantTarget: Position | null,
  castlingRights: GameState['castlingRights']
): Move[] {
  if (color !== 'white' && color !== 'black') {
    return [];
  }

  const moves: Move[] = [];

  for (let row = 0; row <= 7; row++) {
    for (let col = 0; col <= 7; col++) {
      const piece = board[row][col];
      if (piece !== null && piece.color === color) {
        const pieceMoves = getLegalMoves(board, { row, col }, enPassantTarget, castlingRights);
        for (const move of pieceMoves) {
          moves.push(move);
        }
      }
    }
  }

  return moves;
}