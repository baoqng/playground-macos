// bloom-deps: vitest@^1

import { describe, it, expect } from 'vitest';
import { GameState, Piece, Color, CastlingRights, GameStatus } from '../types';
import { detectStalemate } from '../detection/detectStalemate';

function createEmptyBoard(): (Piece | null)[][] {
  return Array.from({ length: 8 }, () => Array(8).fill(null));
}

function createDefaultCastlingRights(): CastlingRights {
  return {
    whiteKingside: false,
    whiteQueenside: false,
    blackKingside: false,
    blackQueenside: false,
  };
}

function createGameState(
  board: (Piece | null)[][],
  currentTurn: Color,
  status: GameStatus = 'playing',
  castlingRights: CastlingRights = createDefaultCastlingRights(),
  enPassantTarget: null = null
): GameState {
  return {
    board,
    currentTurn,
    castlingRights,
    enPassantTarget,
    status,
  };
}

describe('detectStalemate', () => {
  it('returns true for a classic stalemate position (black king cornered with no legal moves)', () => {
    // Classic stalemate: Black king at a8 (row=0, col=0), White queen at b6 (row=2, col=1),
    // White king at c7 (row=1, col=2). Black king cannot move anywhere legally.
    const board = createEmptyBoard();
    // Black king at row 0, col 0 (a8)
    board[0][0] = { type: 'king', color: 'black' };
    // White queen at row 2, col 1 (b6) — attacks b8 and a7, trapping the black king
    board[2][1] = { type: 'queen', color: 'white' };
    // White king at row 1, col 2 (c7)
    board[1][2] = { type: 'king', color: 'white' };

    const gameState = createGameState(board, 'black');
    expect(detectStalemate(gameState)).toBe(true);
  });

  it('returns false when the current player has legal moves available', () => {
    // Starting-like position: both kings on the board, black has legal pawn moves
    const board = createEmptyBoard();
    board[0][4] = { type: 'king', color: 'black' };
    board[7][4] = { type: 'king', color: 'white' };
    // Give black some pawns so it has legal moves
    board[1][0] = { type: 'pawn', color: 'black' };
    board[1][1] = { type: 'pawn', color: 'black' };

    const gameState = createGameState(board, 'black');
    expect(detectStalemate(gameState)).toBe(false);
  });

  it('returns false when white has legal moves', () => {
    const board = createEmptyBoard();
    board[0][4] = { type: 'king', color: 'black' };
    board[7][4] = { type: 'king', color: 'white' };
    board[6][0] = { type: 'pawn', color: 'white' };

    const gameState = createGameState(board, 'white');
    expect(detectStalemate(gameState)).toBe(false);
  });

  it('returns false when the king is in check (checkmate, not stalemate)', () => {
    // Black king at a8 (row=0, col=0) in check from white rook on a1 (row=7, col=0)
    // White king somewhere safe
    const board = createEmptyBoard();
    board[0][0] = { type: 'king', color: 'black' };
    board[7][0] = { type: 'rook', color: 'white' };
    board[7][2] = { type: 'king', color: 'white' };
    // White queen at b6 to restrict movement
    board[1][1] = { type: 'queen', color: 'white' };

    // If the king is in check and has no moves, that is checkmate, not stalemate
    const gameState = createGameState(board, 'black');
    // detectStalemate should return false because the king IS in check
    expect(detectStalemate(gameState)).toBe(false);
  });

  it('returns true for another known stalemate: black king at h8 trapped by white pieces', () => {
    // Black king at h8 (row=0, col=7)
    // White queen at g6 (row=2, col=6) — attacks f8, g7, h7
    // White king at f7 (row=1, col=5)
    const board = createEmptyBoard();
    board[0][7] = { type: 'king', color: 'black' };
    board[2][6] = { type: 'queen', color: 'white' };
    board[1][5] = { type: 'king', color: 'white' };

    const gameState = createGameState(board, 'black');
    expect(detectStalemate(gameState)).toBe(true);
  });

  it('returns false in the initial board position (many legal moves exist)', () => {
    // Set up starting position for white
    const board = createEmptyBoard();
    // White pieces
    board[7][0] = { type: 'rook', color: 'white' };
    board[7][1] = { type: 'knight', color: 'white' };
    board[7][2] = { type: 'bishop', color: 'white' };
    board[7][3] = { type: 'queen', color: 'white' };
    board[7][4] = { type: 'king', color: 'white' };
    board[7][5] = { type: 'bishop', color: 'white' };
    board[7][6] = { type: 'knight', color: 'white' };
    board[7][7] = { type: 'rook', color: 'white' };
    for (let col = 0; col < 8; col++) {
      board[6][col] = { type: 'pawn', color: 'white' };
    }
    // Black pieces
    board[0][0] = { type: 'rook', color: 'black' };
    board[0][1] = { type: 'knight', color: 'black' };
    board[0][2] = { type: 'bishop', color: 'black' };
    board[0][3] = { type: 'queen', color: 'black' };
    board[0][4] = { type: 'king', color: 'black' };
    board[0][5] = { type: 'bishop', color: 'black' };
    board[0][6] = { type: 'knight', color: 'black' };
    board[0][7] = { type: 'rook', color: 'black' };
    for (let col = 0; col < 8; col++) {
      board[1][col] = { type: 'pawn', color: 'black' };
    }

    const castlingRights: CastlingRights = {
      whiteKingside: true,
      whiteQueenside: true,
      blackKingside: true,
      blackQueenside: true,
    };

    const gameState = createGameState(board, 'white', 'playing', castlingRights);
    expect(detectStalemate(gameState)).toBe(false);
  });

  it('returns false when only the king is left but it can still move', () => {
    // Lone white king in the center — has 8 potential moves, all legal
    const board = createEmptyBoard();
    board[4][4] = { type: 'king', color: 'white' };
    board[0][4] = { type: 'king', color: 'black' };

    const gameState = createGameState(board, 'white');
    expect(detectStalemate(gameState)).toBe(false);
  });

  it('stalemate: white king at a1 (row=7, col=0) trapped by black queen and black king', () => {
    // White king at a1 (row=7, col=0)
    // Black queen at b3 (row=5, col=1) — covers a2, b2, c2, ...
    // Black king at c2 (row=6, col=2) — covers b1, b2, c1
    // White king cannot move to a2 (attacked by queen), b1 (attacked by king/queen), b2 (attacked by both)
    const board = createEmptyBoard();
    board[7][0] = { type: 'king', color: 'white' };
    board[5][1] = { type: 'queen', color: 'black' };
    board[6][2] = { type: 'king', color: 'black' };

    const gameState = createGameState(board, 'white');
    expect(detectStalemate(gameState)).toBe(true);
  });

  it('returns false for white when white rook gives it mobility despite restrictions', () => {
    // White king at a1, white rook at h1 — rook gives additional legal moves
    const board = createEmptyBoard();
    board[7][0] = { type: 'king', color: 'white' };
    board[7][7] = { type: 'rook', color: 'white' };
    board[0][4] = { type: 'king', color: 'black' };

    const gameState = createGameState(board, 'white');
    expect(detectStalemate(gameState)).toBe(false);
  });

  it('returns true only for the player whose turn it is', () => {
    // Stalemate position for black, but it is white's turn — should return false
    const board = createEmptyBoard();
    board[0][0] = { type: 'king', color: 'black' };
    board[2][1] = { type: 'queen', color: 'white' };
    board[1][2] = { type: 'king', color: 'white' };

    // When it's white's turn, white has legal moves, so not stalemate for white
    const gameState = createGameState(board, 'white');
    expect(detectStalemate(gameState)).toBe(false);
  });
});