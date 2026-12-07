// bloom-deps:
import { GameState } from '../types';
import { isKingInCheck } from './isKingInCheck';
import { getAllLegalMoves } from '../moves/getAllLegalMoves';

export function detectCheckmate(gameState: GameState): boolean {
  if (gameState === null || gameState === undefined) {
    throw new Error('gameState is null or undefined');
  }

  if (!gameState.board || !Array.isArray(gameState.board) || gameState.board.length !== 8) {
    throw new Error('gameState.board is not an 8x8 array');
  }

  for (let row = 0; row < 8; row++) {
    if (!Array.isArray(gameState.board[row]) || gameState.board[row].length !== 8) {
      throw new Error('gameState.board is not an 8x8 array');
    }
  }

  if (gameState.currentTurn !== 'white' && gameState.currentTurn !== 'black') {
    throw new Error('gameState.currentTurn is not white or black');
  }

  let whiteKingFound = false;
  let blackKingFound = false;

  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 8; col++) {
      const piece = gameState.board[row][col];
      if (piece !== null && piece !== undefined) {
        if (piece.type === 'king') {
          if (piece.color === 'white') {
            whiteKingFound = true;
          } else if (piece.color === 'black') {
            blackKingFound = true;
          }
        }
      }
    }
  }

  if (!whiteKingFound || !blackKingFound) {
    throw new Error('Either king is missing from the board');
  }

  const inCheck = isKingInCheck(gameState.board, gameState.currentTurn);

  if (!inCheck) {
    return false;
  }

  const legalMoves = getAllLegalMoves(gameState);

  return legalMoves.length === 0;
}