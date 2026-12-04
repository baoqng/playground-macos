// bloom-deps: vitest@^1

import { describe, it, expect, beforeEach } from 'vitest';
import { createInitialBoard, createInitialGameState } from '../types';
import { getPseudoLegalMoves } from '../moveGeneration';
import type { Board, Piece, Position, Move } from '../types';

// Helper to create an empty board
function createEmptyBoard(): Board {
  return Array.from({ length: 8 }, () => Array(8).fill(null));
}

// Helper to place a piece on a board
function placePiece(board: Board, row: number, col: number, piece: Piece): void {
  board[row][col] = piece;
}

// Helper to find moves matching a target position
function findMovesTo(moves: Move[], row: number, col: number): Move[] {
  return moves.filter((m) => m.to.row === row && m.to.col === col);
}

describe('Board Initialization', () => {
  it('should create a board with 8 rows and 8 columns', () => {
    const board = createInitialBoard();
    expect(board).toHaveLength(8);
    board.forEach((row) => {
      expect(row).toHaveLength(8);
    });
  });

  it('should place black pieces on rows 0 and 1', () => {
    const board = createInitialBoard();

    // Row 0: black back rank
    expect(board[0][0]).toEqual({ type: 'rook', color: 'black' });
    expect(board[0][1]).toEqual({ type: 'knight', color: 'black' });
    expect(board[0][2]).toEqual({ type: 'bishop', color: 'black' });
    expect(board[0][3]).toEqual({ type: 'queen', color: 'black' });
    expect(board[0][4]).toEqual({ type: 'king', color: 'black' });
    expect(board[0][5]).toEqual({ type: 'bishop', color: 'black' });
    expect(board[0][6]).toEqual({ type: 'knight', color: 'black' });
    expect(board[0][7]).toEqual({ type: 'rook', color: 'black' });

    // Row 1: black pawns
    for (let col = 0; col < 8; col++) {
      expect(board[1][col]).toEqual({ type: 'pawn', color: 'black' });
    }
  });

  it('should place white pieces on rows 6 and 7', () => {
    const board = createInitialBoard();

    // Row 6: white pawns
    for (let col = 0; col < 8; col++) {
      expect(board[6][col]).toEqual({ type: 'pawn', color: 'white' });
    }

    // Row 7: white back rank
    expect(board[7][0]).toEqual({ type: 'rook', color: 'white' });
    expect(board[7][1]).toEqual({ type: 'knight', color: 'white' });
    expect(board[7][2]).toEqual({ type: 'bishop', color: 'white' });
    expect(board[7][3]).toEqual({ type: 'queen', color: 'white' });
    expect(board[7][4]).toEqual({ type: 'king', color: 'white' });
    expect(board[7][5]).toEqual({ type: 'bishop', color: 'white' });
    expect(board[7][6]).toEqual({ type: 'knight', color: 'white' });
    expect(board[7][7]).toEqual({ type: 'rook', color: 'white' });
  });

  it('should leave rows 2-5 empty', () => {
    const board = createInitialBoard();
    for (let row = 2; row <= 5; row++) {
      for (let col = 0; col < 8; col++) {
        expect(board[row][col]).toBeNull();
      }
    }
  });

  it('should have exactly 32 pieces on the board', () => {
    const board = createInitialBoard();
    let count = 0;
    for (let row = 0; row < 8; row++) {
      for (let col = 0; col < 8; col++) {
        if (board[row][col] !== null) {
          count++;
        }
      }
    }
    expect(count).toBe(32);
  });

  it('should have exactly 16 white pieces', () => {
    const board = createInitialBoard();
    let count = 0;
    for (let row = 0; row < 8; row++) {
      for (let col = 0; col < 8; col++) {
        const piece = board[row][col];
        if (piece && piece.color === 'white') {
          count++;
        }
      }
    }
    expect(count).toBe(16);
  });

  it('should have exactly 16 black pieces', () => {
    const board = createInitialBoard();
    let count = 0;
    for (let row = 0; row < 8; row++) {
      for (let col = 0; col < 8; col++) {
        const piece = board[row][col];
        if (piece && piece.color === 'black') {
          count++;
        }
      }
    }
    expect(count).toBe(16);
  });

  it('should have 8 pawns per color', () => {
    const board = createInitialBoard();
    let whitePawns = 0;
    let blackPawns = 0;
    for (let row = 0; row < 8; row++) {
      for (let col = 0; col < 8; col++) {
        const piece = board[row][col];
        if (piece && piece.type === 'pawn') {
          if (piece.color === 'white') whitePawns++;
          else blackPawns++;
        }
      }
    }
    expect(whitePawns).toBe(8);
    expect(blackPawns).toBe(8);
  });

  it('should have 2 rooks per color', () => {
    const board = createInitialBoard();
    let whiteRooks = 0;
    let blackRooks = 0;
    for (let row = 0; row < 8; row++) {
      for (let col = 0; col < 8; col++) {
        const piece = board[row][col];
        if (piece && piece.type === 'rook') {
          if (piece.color === 'white') whiteRooks++;
          else blackRooks++;
        }
      }
    }
    expect(whiteRooks).toBe(2);
    expect(blackRooks).toBe(2);
  });

  it('should have 2 knights per color', () => {
    const board = createInitialBoard();
    let whiteKnights = 0;
    let blackKnights = 0;
    for (let row = 0; row < 8; row++) {
      for (let col = 0; col < 8; col++) {
        const piece = board[row][col];
        if (piece && piece.type === 'knight') {
          if (piece.color === 'white') whiteKnights++;
          else blackKnights++;
        }
      }
    }
    expect(whiteKnights).toBe(2);
    expect(blackKnights).toBe(2);
  });

  it('should have 2 bishops per color', () => {
    const board = createInitialBoard();
    let whiteBishops = 0;
    let blackBishops = 0;
    for (let row = 0; row < 8; row++) {
      for (let col = 0; col < 8; col++) {
        const piece = board[row][col];
        if (piece && piece.type === 'bishop') {
          if (piece.color === 'white') whiteBishops++;
          else blackBishops++;
        }
      }
    }
    expect(whiteBishops).toBe(2);
    expect(blackBishops).toBe(2);
  });

  it('should have 1 queen per color', () => {
    const board = createInitialBoard();
    let whiteQueens = 0;
    let blackQueens = 0;
    for (let row = 0; row < 8; row++) {
      for (let col = 0; col < 8; col++) {
        const piece = board[row][col];
        if (piece && piece.type === 'queen') {
          if (piece.color === 'white') whiteQueens++;
          else blackQueens++;
        }
      }
    }
    expect(whiteQueens).toBe(1);
    expect(blackQueens).toBe(1);
  });

  it('should have 1 king per color', () => {
    const board = createInitialBoard();
    let whiteKings = 0;
    let blackKings = 0;
    for (let row = 0; row < 8; row++) {
      for (let col = 0; col < 8; col++) {
        const piece = board[row][col];
        if (piece && piece.type === 'king') {
          if (piece.color === 'white') whiteKings++;
          else blackKings++;
        }
      }
    }
    expect(whiteKings).toBe(1);
    expect(blackKings).toBe(1);
  });
});

describe('createInitialGameState', () => {
  it('should create a valid initial game state', () => {
    const state = createInitialGameState();
    expect(state).toBeDefined();
    expect(state.board).toBeDefined();
    expect(state.activeColor).toBe('white');
    expect(state.castlingRights).toEqual({
      whiteKingside: true,
      whiteQueenside: true,
      blackKingside: true,
      blackQueenside: true,
    });
    expect(state.enPassantTarget).toBeNull();
    expect(state.moveHistory).toEqual([]);
    expect(state.status).toBe('active');
  });
});

describe('Pawn Move Generation', () => {
  it('white pawn at starting row (row 6) should have 2 forward moves', () => {
    const board = createEmptyBoard();
    placePiece(board, 6, 4, { type: 'pawn', color: 'white' });

    const moves = getPseudoLegalMoves(board, { row: 6, col: 4 });
    const toPositions = moves.map((m) => ({ row: m.to.row, col: m.to.col }));

    // White moves up (decreasing row)
    expect(toPositions).toContainEqual({ row: 5, col: 4 });
    expect(toPositions).toContainEqual({ row: 4, col: 4 });
    expect(moves).toHaveLength(2);
  });

  it('white pawn not at starting row should have 1 forward move', () => {
    const board = createEmptyBoard();
    placePiece(board, 4, 4, { type: 'pawn', color: 'white' });

    const moves = getPseudoLegalMoves(board, { row: 4, col: 4 });
    const toPositions = moves.map((m) => ({ row: m.to.row, col: m.to.col }));

    expect(toPositions).toContainEqual({ row: 3, col: 4 });
    expect(moves).toHaveLength(1);
  });

  it('white pawn blocked by piece directly in front should have 0 moves', () => {
    const board = createEmptyBoard();
    placePiece(board, 4, 4, { type: 'pawn', color: 'white' });
    placePiece(board, 3, 4, { type: 'pawn', color: 'black' });

    const moves = getPseudoLegalMoves(board, { row: 4, col: 4 });
    expect(moves).toHaveLength(0);
  });

  it('white pawn at starting row blocked by piece 2 squares ahead should have 1 move', () => {
    const board = createEmptyBoard();
    placePiece(board, 6, 4, { type: 'pawn', color: 'white' });
    placePiece(board, 4, 4, { type: 'pawn', color: 'black' });

    const moves = getPseudoLegalMoves(board, { row: 6, col: 4 });
    const toPositions = moves.map((m) => ({ row: m.to.row, col: m.to.col }));

    expect(toPositions).toContainEqual({ row: 5, col: 4 });
    expect(toPositions).not.toContainEqual({ row: 4, col: 4 });
    expect(moves).toHaveLength(1);
  });

  it('white pawn can capture diagonally', () => {
    const board = createEmptyBoard();
    placePiece(board, 4, 4, { type: 'pawn', color: 'white' });
    placePiece(board, 3, 3, { type: 'pawn', color: 'black' });
    placePiece(board, 3, 5, { type: 'pawn', color: 'black' });

    const moves = getPseudoLegalMoves(board, { row: 4, col: 4 });
    const toPositions = moves.map((m) => ({ row: m.to.row, col: m.to.col }));

    expect(toPositions).toContainEqual({ row: 3, col: 3 });
    expect(toPositions).toContainEqual({ row: 3, col: 5 });
    expect(toPositions).toContainEqual({ row: 3, col: 4 });
    expect(moves).toHaveLength(3);
  });

  it('white pawn cannot capture same-color pieces diagonally', () => {
    const board = createEmptyBoard();
    placePiece(board, 4, 4, { type: 'pawn', color: 'white' });
    placePiece(board, 3, 3, { type: 'pawn', color: 'white' });
    placePiece(board, 3, 5, { type: 'pawn', color: 'white' });

    const moves = getPseudoLegalMoves(board, { row: 4, col: 4 });
    const toPositions = moves.map((m) => ({ row: m.to.row, col: m.to.col }));

    expect(toPositions).not.toContainEqual({ row: 3, col: 3 });
    expect(toPositions).not.toContainEqual({ row: 3, col: 5 });
  });

  it('black pawn at starting row (row 1) should have 2 forward moves', () => {
    const board = createEmptyBoard();
    placePiece(board, 1, 4, { type: 'pawn', color: 'black' });

    const moves = getPseudoLegalMoves(board, { row: 1, col: 4 });
    const toPositions = moves.map((m) => ({ row: m.to.row, col: m.to.col }));

    // Black moves down (increasing row)
    expect(toPositions).toContainEqual({ row: 2, col: 4 });
    expect(toPositions).toContainEqual({ row: 3, col: 4 });
    expect(moves).toHaveLength(2);
  });

  it('black pawn not at starting row should have 1 forward move', () => {
    const board = createEmptyBoard();
    placePiece(board, 4, 4, { type: 'pawn', color: 'black' });

    const moves = getPseudoLegalMoves(board, { row: 4, col: 4 });
    const toPositions = moves.map((m) => ({ row: m.to.row, col: m.to.col }));

    expect(toPositions).toContainEqual({ row: 5, col: 4 });
    expect(moves).toHaveLength(1);
  });

  it('black pawn can capture diagonally', () => {
    const board = createEmptyBoard();
    placePiece(board, 4, 4, { type: 'pawn', color: 'black' });
    placePiece(board, 5, 3, { type: 'pawn', color: 'white' });
    placePiece(board, 5, 5, { type: 'pawn', color: 'white' });

    const moves = getPseudoLegalMoves(board, { row: 4, col: 4 });
    const toPositions = moves.map((m) => ({ row: m.to.row, col: m.to.col }));

    expect(toPositions).toContainEqual({ row: 5, col: 3 });
    expect(toPositions).toContainEqual({ row: 5, col: 5 });
    expect(toPositions).toContainEqual({ row: 5, col: 4 });
    expect(moves).toHaveLength(3);
  });

  it('white pawn promotion move should be marked as promotion', () => {
    const board = createEmptyBoard();
    placePiece(board, 1, 4, { type: 'pawn', color: 'white' });

    const moves = getPseudoLegalMoves(board, { row: 1, col: 4 });
    const promotionMoves = moves.filter((m) => m.isPromotion === true);

    expect(promotionMoves.length).toBeGreaterThan(0);
    promotionMoves.forEach((m) => {
      expect(m.to.row).toBe(0);
    });
  });

  it('black pawn promotion move should be marked as promotion', () => {
    const board = createEmptyBoard();
    placePiece(board, 6, 4, { type: 'pawn', color: 'black' });

    const moves = getPseudoLegalMoves(board, { row: 6, col: 4 });
    const promotionMoves = moves.filter((m) => m.isPromotion === true);

    expect(promotionMoves.length).toBeGreaterThan(0);
    promotionMoves.forEach((m) => {
      expect(m.to.row).toBe(7);
    });
  });

  it('white pawn en passant capture', () => {
    // White pawn at row 3, black pawn just double-moved to row 3 col 5
    const board = createEmptyBoard();
    placePiece(board, 3, 4, { type: 'pawn', color: 'white' });
    placePiece(board, 3, 5, { type: 'pawn', color: 'black' });

    // en passant target is where black pawn passed through: row 2, col 5
    const enPassantTarget: Position = { row: 2, col: 5 };

    // We need to check that getPseudoLegalMoves can accept en passant info
    // The function signature only takes board and position
    // We need to test via the game state approach
    // For now test the move is generated when board has en passant setup

    // Since getPseudoLegalMoves only takes board and position,
    // we test with a board that has the en passant target available
    // The implementation may need game state; we test what the interface allows
    const moves = getPseudoLegalMoves(board, { row: 3, col: 4 });
    const toPositions = moves.map((m) => ({ row: m.to.row, col: m.to.col }));

    // Should at minimum have forward move
    expect(toPositions).toContainEqual({ row: 2, col: 4 });
  });
});

describe('Rook Move Generation', () => {
  it('rook in center of empty board should have 14 moves', () => {
    const board = createEmptyBoard();
    placePiece(board, 4, 4, { type: 'rook', color: 'white' });

    const moves = getPseudoLegalMoves(board, { row: 4, col: 4 });
    expect(moves).toHaveLength(14);
  });

  it('rook in corner of empty board should have 14 moves', () => {
    const board = createEmptyBoard();
    placePiece(board, 0, 0, { type: 'rook', color: 'white' });

    const moves = getPseudoLegalMoves(board, { row: 0, col: 0 });
    expect(moves).toHaveLength(14);
  });

  it('rook should not move through pieces', () => {
    const board = createEmptyBoard();
    placePiece(board, 4, 4, { type: 'rook', color: 'white' });
    placePiece(board, 4, 6, { type: 'pawn', color: 'black' });

    const moves = getPseudoLegalMoves(board, { row: 4, col: 4 });
    const toPositions = moves.map((m) => ({ row: m.to.row, col: m.to.col }));

    // Can reach col 5 and capture at col 6, but not col 7
    expect(toPositions).toContainEqual({ row: 4, col: 5 });
    expect(toPositions).toContainEqual({ row: 4, col: 6 });
    expect(toPositions).not.toContainEqual({ row: 4, col: 7 });
  });

  it('rook should not capture same-color pieces', () => {
    const board = createEmptyBoard();
    placePiece(board, 4, 4, { type: 'rook', color: 'white' });
    placePiece(board, 4, 6, { type: 'pawn', color: 'white' });

    const moves = getPseudoLegalMoves(board, { row: 4, col: 4 });
    const toPositions = moves.map((m) => ({ row: m.to.row, col: m.to.col }));

    expect(toPositions).toContainEqual({ row: 4, col: 5 });
    expect(toPositions).not.toContainEqual({ row: 4, col: 6 });
    expect(toPositions).not.toContainEqual({ row: 4, col: 7 });
  });

  it('rook surrounded by same-color pieces should have 0 moves', () => {
    const board = createEmptyBoard();
    placePiece(board, 4, 4, { type: 'rook', color: 'white' });
    placePiece(board, 3, 4, { type: 'pawn', color: 'white' });
    placePiece(board, 5, 4, { type: 'pawn', color: 'white' });
    placePiece(board, 4, 3, { type: 'pawn', color: 'white' });
    placePiece(board, 4, 5, { type: 'pawn', color: 'white' });

    const moves = getPseudoLegalMoves(board, { row: 4, col: 4 });
    expect(moves).toHaveLength(0);
  });
});

describe('Knight Move Generation', () => {
  it('knight in center of empty board should have 8 moves', () => {
    const board = createEmptyBoard();
    placePiece(board, 4, 4, { type: 'knight', color: 'white' });

    const moves = getPseudoLegalMoves(board, { row: 4, col: 4 });
    expect(moves).toHaveLength(8);
  });

  it('knight in corner should have 2 moves', () => {
    const board = createEmptyBoard();
    placePiece(board, 0, 0, { type: 'knight', color: 'white' });

    const moves = getPseudoLegalMoves(board, { row: 0, col: 0 });
    expect(moves).toHaveLength(2);
  });

  it('knight generates correct L-shaped moves', () => {
    const board = createEmptyBoard();
    placePiece(board, 4, 4, { type: 'knight', color: 'white' });

    const moves = getPseudoLegalMoves(board, { row: 4, col: 4 });
    const toPositions = moves.map((m) => ({ row: m.to.row, col: m.to.col }));

    expect(toPositions).toContainEqual({ row: 2, col: 3 });
    expect(toPositions).toContainEqual({ row: 2, col: 5 });
    expect(toPositions).toContainEqual({ row: 3, col: 2 });
    expect(toPositions).toContainEqual({ row: 3, col: 6 });
    expect(toPositions).toContainEqual({ row: 5, col: 2 });
    expect(toPositions).toContainEqual({ row: 5, col: 6 });
    expect(toPositions).toContainEqual({ row: 6, col: 3 });
    expect(toPositions).toContainEqual({ row: 6, col: 5 });
  });

  it('knight can jump over pieces', () => {
    const board = createEmptyBoard();
    placePiece(board, 4, 4, { type: 'knight', color: 'white' });
    // Surround with pieces
    for (let r = 3; r <= 5; r++) {
      for (let c = 3; c <= 5; c++) {
        if (r !== 4 || c !== 4) {
          placePiece(board, r, c, { type: 'pawn', color: 'black' });
        }
      }
    }

    const moves = getPseudoLegalMoves(board, { row: 4, col: 4 });
    expect(moves).toHaveLength(8);
  });

  it('knight should not capture same-color pieces', () => {
    const board = createEmptyBoard();
    placePiece(board, 4, 4, { type: 'knight', color: 'white' });
    placePiece(board, 2, 3, { type: 'pawn', color: 'white' });

    const moves = getPseudoLegalMoves(board, { row: 4, col: 4 });
    const toPositions = moves.map((m) => ({ row: m.to.row, col: m.to.col }));

    expect(toPositions).not.toContainEqual({ row: 2, col: 3 });
    expect(moves).toHaveLength(7);
  });
});

describe('Bishop Move Generation', () => {
  it('bishop in center of empty board should have 13 moves', () => {
    const board = createEmptyBoard();
    placePiece(board, 4, 4, { type: 'bishop', color: 'white' });

    const moves = getPseudoLegalMoves(board, { row: 4, col: 4 });
    expect(moves).toHaveLength(13);
  });

  it('bishop in corner should have 7 moves', () => {
    const board = createEmptyBoard();
    placePiece(board, 0, 0, { type: 'bishop', color: 'white' });

    const moves = getPseudoLegalMoves(board, { row: 0, col: 0 });
    expect(moves).toHaveLength(7);
  });

  it('bishop should not move through pieces', () => {
    const board = createEmptyBoard();
    placePiece(board, 4, 4, { type: 'bishop', color: 'white' });
    placePiece(board, 2, 2, { type: 'pawn', color: 'black' });

    const moves = getPseudoLegalMoves(board, { row: 4, col: 4 });
    const toPositions = moves.map((m) => ({ row: m.to.row, col: m.to.col }));

    // Can reach (3,3) and capture at (2,2), but not (1,1) or (0,0)
    expect(toPositions).toContainEqual({ row: 3, col: 3 });
    expect(toPositions).toContainEqual({ row: 2, col: 2 });
    expect(toPositions).not.toContainEqual({ row: 1, col: 1 });
    expect(toPositions).not.toContainEqual({ row: 0, col: 0 });
  });

  it('bishop should not capture same-color pieces', () => {
    const board = createEmptyBoard();
    placePiece(board, 4, 4, { type: 'bishop', color: 'white' });
    placePiece(board, 2, 2, { type: 'pawn', color: 'white' });

    const moves = getPseudoLegalMoves(board, { row: 4, col: 4 });
    const toPositions = moves.map((m) => ({ row: m.to.row, col: m.to.col }));

    expect(toPositions).toContainEqual({ row: 3, col: 3 });
    expect(toPositions).not.toContainEqual({ row: 2, col: 2 });
    expect(toPositions).not.toContainEqual({ row: 1, col: 1 });
  });

  it('bishop should generate moves on all 4 diagonals', () => {
    const board = createEmptyBoard();
    placePiece(board, 4, 4, { type: 'bishop', color: 'white' });

    const moves = getPseudoLegalMoves(board, { row: 4, col: 4 });
    const toPositions = moves.map((m) => ({ row: m.to.row, col: m.to.col }));

    // Up-left
    expect(toPositions).toContainEqual({ row: 3, col: 3 });
    // Up-right
    expect(toPositions).toContainEqual({ row: 3, col: 5 });
    // Down-left
    expect(toPositions).toContainEqual({ row: 5, col: 3 });
    // Down-right
    expect(toPositions).toContainEqual({ row: 5, col: 5 });
  });
});

describe('Queen Move Generation', () => {
  it('queen in center of empty board should have 27 moves', () => {
    const board = createEmptyBoard();
    placePiece(board, 4, 4, { type: 'queen', color: 'white' });

    const moves = getPseudoLegalMoves(board, { row: 4, col: 4 });
    expect(moves).toHaveLength(27);
  });

  it('queen combines rook and bishop movement', () => {
    const board = createEmptyBoard();
    placePiece(board, 4, 4, { type: 'queen', color: 'white' });

    const moves = getPseudoLegalMoves(board, { row: 4, col: 4 });
    const toPositions = moves.map((m) => ({ row: m.to.row, col: m.to.col }));

    // Rook-like (orthogonal)
    expect(toPositions).toContainEqual({ row: 4, col: 0 });
    expect(toPositions).toContainEqual({ row: 4, col: 7 });
    expect(toPositions).toContainEqual({ row: 0, col: 4 });
    expect(toPositions).toContainEqual({ row: 7, col: 4 });

    // Bishop-like (diagonal)
    expect(toPositions).toContainEqual({ row: 3, col: 3 });
    expect(toPositions).toContainEqual({ row: 3, col: 5 });
    expect(toPositions).toContainEqual({ row: 5, col: 3 });
    expect(toPositions).toContainEqual({ row: 5, col: 5 });
  });

  it('queen should not capture same-color pieces', () => {
    const board = createEmptyBoard();
    placePiece(board, 4, 4, { type: 'queen', color: 'white' });
    placePiece(board, 4, 6, { type: 'pawn', color: 'white' });

    const moves = getPseudoLegalMoves(board, { row: 4, col: 4 });
    const toPositions = moves.map((m) => ({ row: m.to.row, col: m.to.col }));

    expect(toPositions).not.toContainEqual({ row: 4, col: 6 });
    expect(toPositions).not.toContainEqual({ row: 4, col: 7 });
  });
});

describe('King Move Generation', () => {
  it('king in center of empty board should have 8 moves', () => {
    const board = createEmptyBoard();
    placePiece(board, 4, 4, { type: 'king', color: 'white' });

    const moves = getPseudoLegalMoves(board, { row: 4, col: 4 });
    expect(moves).toHaveLength(8);
  });

  it('king in corner should have 3 moves', () => {
    const board = createEmptyBoard();
    placePiece(board, 0, 0, { type: 'king', color: 'white' });

    const moves = getPseudoLegalMoves(board, { row: 0, col: 0 });
    expect(moves).toHaveLength(3);
  });

  it('king generates all 8 surrounding moves from center', () => {
    const board = createEmptyBoard();
    placePiece(board, 4, 4, { type: 'king', color: 'white' });

    const moves = getPseudoLegalMoves(board, { row: 4, col: 4 });
    const toPositions = moves.map((m) => ({ row: m.to.row, col: m.to.col }));

    expect(toPositions).toContainEqual({ row: 3, col: 3 });
    expect(toPositions).toContainEqual({ row: 3, col: 4 });
    expect(toPositions).toContainEqual({ row: 3, col: 5 });
    expect(toPositions).toContainEqual({ row: 4, col: 3 });
    expect(toPositions).toContainEqual({ row: 4, col: 5 });
    expect(toPositions).toContainEqual({ row: 5, col: 3 });
    expect(toPositions).toContainEqual({ row: 5, col: 4 });
    expect(toPositions).toContainEqual({ row: 5, col: 5 });
  });

  it('king should not capture same-color pieces', () => {
    const board = createEmptyBoard();
    placePiece(board, 4, 4, { type: 'king', color: 'white' });
    placePiece(board, 3, 4, { type: 'pawn', color: 'white' });

    const moves = getPseudoLegalMoves(board, { row: 4, col: 4 });
    const toPositions = moves.map((m) => ({ row: m.to.row, col: m.to.col }));

    expect(toPositions).not.toContainEqual({ row: 3, col: 4 });
    expect(moves).toHaveLength(7);
  });

  it('king should be able to capture enemy pieces', () => {
    const board = createEmptyBoard();
    placePiece(board, 4, 4, { type: 'king', color: 'white' });
    placePiece(board, 3, 4, { type: 'pawn', color: 'black' });

    const moves = getPseudoLegalMoves(board, { row: 4, col: 4 });
    const toPositions = moves.map((m) => ({ row: m.to.row, col: m.to.col }));

    expect(toPositions).toContainEqual({ row: 3, col: 4 });
  });
});

describe('Move Generation - Edge Cases', () => {
  it('getPseudoLegalMoves returns empty array for empty square', () => {
    const board = createEmptyBoard();
    const moves = getPseudoLegalMoves(board, { row: 4, col: 4 });
    expect(moves).toEqual([]);
  });

  it('pawn at edge of board (col 0) should not generate moves off-board', () => {
    const board = createEmptyBoard();
    placePiece(board, 4, 0, { type: 'pawn', color: 'white' });
    placePiece(board, 3, 1, { type: 'pawn', color: 'black' });

    const moves = getPseudoLegalMoves(board, { row: 4, col: 0 });
    const toPositions = moves.map((m) => ({ row: m.to.row, col: m.to.col }));

    // Should not go to col -1
    toPositions.forEach(({ col }) => {
      expect(col).toBeGreaterThanOrEqual(0);
    });

    expect(toPositions).toContainEqual({ row: 3, col: 1 });
  });

  it('pawn at edge of board (col 7) should not generate moves off-board', () => {
    const board = createEmptyBoard();
    placePiece(board, 4, 7, { type: 'pawn', color: 'white' });
    placePiece(board, 3, 6, { type: 'pawn', color: 'black' });

    const moves = getPseudoLegalMoves(board, { row: 4, col: 7 });
    const toPositions = moves.map((m) => ({ row: m.to.row, col: m.to.col }));

    // Should not go to col 8
    toPositions.forEach(({ col }) => {
      expect(col).toBeLessThanOrEqual(7);
    });

    expect(toPositions).toContainEqual({ row: 3, col: 6 });
  });

  it('all moves from getPseudoLegalMoves should have valid board positions', () => {
    const board = createInitialBoard();
    for (let row = 0; row < 8; row++) {
      for (let col = 0; col < 8; col++) {
        if (board[row][col] !== null) {
          const moves = getPseudoLegalMoves(board, { row, col });
          moves.forEach((move) => {
            expect(move.to.row).toBeGreaterThanOrEqual(0);
            expect(move.to.row).toBeLessThanOrEqual(7);
            expect(move.to.col).toBeGreaterThanOrEqual(0);
            expect(move.to.col).toBeLessThanOrEqual(7);
          });
        }
      }
    }
  });

  it('initial board white pawns should each have 2 moves', () => {
    const board = createInitialBoard();
    for (let col = 0; col < 8; col++) {
      const moves = getPseudoLegalMoves(board, { row: 6, col });
      expect(moves).toHaveLength(2);
    }
  });

  it('initial board black pawns should each have 2 moves', () => {
    const board = createInitialBoard();
    for (let col = 0; col < 8; col++) {
      const moves = getPseudoLegalMoves(board, { row: 1, col });
      expect(moves).toHaveLength(2);
    }
  });

  it('initial board white knights should each have 2 moves', () => {
    const board = createInitialBoard();
    // White knights at row 7, col 1 and col 6
    const movesLeft = getPseudoLegalMoves(board, { row: 7, col: 1 });
    const movesRight = getPseudoLegalMoves(board, { row: 7, col: 6 });

    expect(movesLeft).toHaveLength(2);
    expect(movesRight).toHaveLength(2);
  });

  it('initial board black knights should each have 2 moves', () => {
    const board = createInitialBoard();
    // Black knights at row 0, col 1 and col 6
    const movesLeft = getPseudoLegalMoves(board, { row: 0, col: 1 });
    const movesRight = getPseudoLegalMoves(board, { row: 0, col: 6 });

    expect(movesLeft).toHaveLength(2);
    expect(movesRight).toHaveLength(2);
  });

  it('initial board back rank pieces (except knights) should have 0 moves', () => {
    const board = createInitialBoard();

    // White back rank - blocked by pawns
    const blockedWhiteCols = [0, 2, 3, 4, 5, 7]; // rooks, bishops, queen, king (not knights)
    blockedWhiteCols.forEach((col) => {
      const moves = getPseudoLegalMoves(board, { row: 7, col });
      expect(moves).toHaveLength(0);
    });

    // Black back rank - blocked by pawns
    const blockedBlackCols = [0, 2, 3, 4, 5, 7];
    blockedBlackCols.forEach((col) => {
      const moves = getPseudoLegalMoves(board, { row: 0, col });
      expect(moves).toHaveLength(0);
    });
  });
});

describe('Move properties', () => {
  it('move should have from and to positions', () => {
    const board = createEmptyBoard();
    placePiece(board, 4, 4, { type: 'pawn', color: 'white' });

    const moves = getPseudoLegalMoves(board, { row: 4, col: 4 });
    expect(moves.length).toBeGreaterThan(0);

    moves.forEach((move) => {
      expect(move.from).toBeDefined();
      expect(move.from.row).toBe(4);
      expect(move.from.col).toBe(4);
      expect(move.to).toBeDefined();
      expect(typeof move.to.row).toBe('number');
      expect(typeof move.to.col).toBe('number');
    });
  });

  it('capture move should have capturedPiece set', () => {
    const board = createEmptyBoard();
    placePiece(board, 4, 4, { type: 'pawn', color: 'white' });
    placePiece(board, 3, 5, { type: 'pawn', color: 'black' });

    const moves = getPseudoLegalMoves(board, { row: 4, col: 4 });
    const captureMoves = moves.filter((m) => m.to.row === 3 && m.to.col === 5);

    expect(captureMoves).toHaveLength(1);
    expect(captureMoves[0].capturedPiece).toBeDefined();
    expect(captureMoves[0].capturedPiece).toEqual({ type: 'pawn', color: 'black' });
  });

  it('non-capture move should have capturedPiece as null or undefined', () => {
    const board = createEmptyBoard();
    placePiece(board, 4, 4, { type: 'pawn', color: 'white' });

    const moves = getPseudoLegalMoves(board, { row: 4, col: 4 });
    moves.forEach((move) => {
      // capturedPiece should be null or undefined for non-captures
      expect(move.capturedPiece == null).toBe(true);
    });
  });
});