// bloom-deps:
import { BoardState, Color } from '../types';
import { isInCheck } from './isInCheck';
import { getAllLegalMoves } from '../moves/allLegalMoves';

export function isCheckmate(state: BoardState): boolean {
  if (state === null || state === undefined) {
    throw new Error('state is null or undefined');
  }

  if (!Array.isArray(state.board) || state.board.length !== 8) {
    throw new Error('state.board is not an 8×8 array');
  }

  for (let i = 0; i < 8; i++) {
    if (!Array.isArray(state.board[i]) || state.board[i].length !== 8) {
      throw new Error('state.board is not an 8×8 array');
    }
  }

  if (state.activeColor !== Color.White && state.activeColor !== Color.Black) {
    throw new Error('state.activeColor is not a valid Color value');
  }

  let whiteKingFound = false;
  let blackKingFound = false;

  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 8; col++) {
      const piece = state.board[row][col];
      if (piece !== null && piece !== undefined) {
        if (piece.type === 'king') {
          if (piece.color === Color.White) {
            whiteKingFound = true;
          } else if (piece.color === Color.Black) {
            blackKingFound = true;
          }
        }
      }
    }
  }

  if (!whiteKingFound || !blackKingFound) {
    throw new Error("Either player's king is missing from the board");
  }

  const inCheck = isInCheck(state.board, state.activeColor);
  if (!inCheck) {
    return false;
  }

  const legalMoves = getAllLegalMoves(state);
  return legalMoves.length === 0;
}