// bloom-deps:
import { GameState } from '../types';
import { detectCheckmate } from '../detection/detectCheckmate';
import { detectStalemate } from '../detection/detectStalemate';
import { isKingInCheck } from '../detection/isKingInCheck';
import { findKingPosition } from '../detection/findKingPosition';

export function updateGameStatus(gameState: GameState): GameState {
  if (gameState === null || gameState === undefined) {
    throw new Error('gameState must not be null or undefined');
  }

  const { board, currentTurn } = gameState;

  if (!board || !Array.isArray(board) || board.length !== 8) {
    throw new Error('board must be an 8x8 array');
  }

  for (let row = 0; row < 8; row++) {
    if (!Array.isArray(board[row]) || board[row].length !== 8) {
      throw new Error('board must be an 8x8 array');
    }
    for (let col = 0; col < 8; col++) {
      const cell = board[row][col];
      if (cell !== null) {
        if (
          typeof cell !== 'object' ||
          !cell.type ||
          !cell.color ||
          typeof cell.type !== 'string' ||
          typeof cell.color !== 'string'
        ) {
          throw new Error('board cell contains invalid Piece structure');
        }
        const validTypes = ['pawn', 'knight', 'bishop', 'rook', 'queen', 'king'];
        const validColors = ['white', 'black'];
        if (!validTypes.includes(cell.type) || !validColors.includes(cell.color)) {
          throw new Error('board cell contains invalid Piece structure');
        }
      }
    }
  }

  if (currentTurn !== 'white' && currentTurn !== 'black') {
    throw new Error('currentTurn must be "white" or "black"');
  }

  // This will throw if king is missing
  findKingPosition(board, currentTurn);

  let newStatus: GameState['status'];

  if (detectCheckmate(gameState)) {
    newStatus = 'checkmate';
  } else if (detectStalemate(gameState)) {
    newStatus = 'stalemate';
  } else if (isKingInCheck(board, currentTurn)) {
    newStatus = 'check';
  } else {
    newStatus = 'playing';
  }

  return {
    ...gameState,
    status: newStatus,
  };
}