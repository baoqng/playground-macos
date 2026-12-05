// bloom-deps: vitest@^1

import { describe, it, expect, beforeEach } from 'vitest';
import { Board, Piece, Position, GameState, PieceColor, GameStatusType } from '../types';
import { createInitialBoard } from '../types';
import { isKingInCheck, isSquareAttacked, findKingPosition, getLegalMoves } from '../checkDetection';
import { createGameState, applyMove, getGameStatus } from '../gameState';

// Helper to create an empty board
function createEmptyBoard(): Board {
  return Array.from({ length: 8 }, () => Array(8).fill(null));
}

// Helper to place a piece on the board
function placePiece(board: Board, row: number, col: number, piece: Piece): void {
  board[row][col] = piece;
}

describe('isKingInCheck', () => {
  it('returns false when king is not in check on empty board', () => {
    const board = createEmptyBoard();
    placePiece(board, 7, 4, { type: 'king', color: 'white' });
    expect(isKingInCheck(board, 'white')).toBe(false);
  });

  it('detects check from enemy rook (horizontal)', () => {
    const board = createEmptyBoard();
    placePiece(board, 7, 4, { type: 'king', color: 'white' });
    placePiece(board, 7, 0, { type: 'rook', color: 'black' });
    expect(isKingInCheck(board, 'white')).toBe(true);
  });

  it('detects check from enemy rook (vertical)', () => {
    const board = createEmptyBoard();
    placePiece(board, 7, 4, { type: 'king', color: 'white' });
    placePiece(board, 0, 4, { type: 'rook', color: 'black' });
    expect(isKingInCheck(board, 'white')).toBe(true);
  });

  it('does NOT detect check from enemy rook blocked by friendly piece', () => {
    const board = createEmptyBoard();
    placePiece(board, 7, 4, { type: 'king', color: 'white' });
    placePiece(board, 7, 2, { type: 'pawn', color: 'white' });
    placePiece(board, 7, 0, { type: 'rook', color: 'black' });
    expect(isKingInCheck(board, 'white')).toBe(false);
  });

  it('detects check from enemy bishop (diagonal)', () => {
    const board = createEmptyBoard();
    placePiece(board, 7, 4, { type: 'king', color: 'white' });
    placePiece(board, 4, 1, { type: 'bishop', color: 'black' });
    expect(isKingInCheck(board, 'white')).toBe(true);
  });

  it('does NOT detect check from bishop blocked by piece', () => {
    const board = createEmptyBoard();
    placePiece(board, 7, 4, { type: 'king', color: 'white' });
    placePiece(board, 6, 3, { type: 'pawn', color: 'white' });
    placePiece(board, 4, 1, { type: 'bishop', color: 'black' });
    expect(isKingInCheck(board, 'white')).toBe(false);
  });

  it('detects check from enemy queen (horizontal)', () => {
    const board = createEmptyBoard();
    placePiece(board, 7, 4, { type: 'king', color: 'white' });
    placePiece(board, 7, 0, { type: 'queen', color: 'black' });
    expect(isKingInCheck(board, 'white')).toBe(true);
  });

  it('detects check from enemy queen (diagonal)', () => {
    const board = createEmptyBoard();
    placePiece(board, 7, 4, { type: 'king', color: 'white' });
    placePiece(board, 4, 7, { type: 'queen', color: 'black' });
    expect(isKingInCheck(board, 'white')).toBe(true);
  });

  it('detects check from enemy knight', () => {
    const board = createEmptyBoard();
    placePiece(board, 7, 4, { type: 'king', color: 'white' });
    placePiece(board, 5, 3, { type: 'knight', color: 'black' });
    expect(isKingInCheck(board, 'white')).toBe(true);
  });

  it('detects check from enemy knight (another offset)', () => {
    const board = createEmptyBoard();
    placePiece(board, 7, 4, { type: 'king', color: 'white' });
    placePiece(board, 5, 5, { type: 'knight', color: 'black' });
    expect(isKingInCheck(board, 'white')).toBe(true);
  });

  it('does NOT detect check from friendly knight', () => {
    const board = createEmptyBoard();
    placePiece(board, 7, 4, { type: 'king', color: 'white' });
    placePiece(board, 5, 3, { type: 'knight', color: 'white' });
    expect(isKingInCheck(board, 'white')).toBe(false);
  });

  it('detects check from black pawn (white king row 6, pawn at row 5)', () => {
    // Black pawn attacks downward from row perspective: black pawn at row r attacks row r+1
    // White king at row 6, black pawn attacks diagonally downward → pawn at row 5 col+1 or col-1
    const board = createEmptyBoard();
    placePiece(board, 6, 4, { type: 'king', color: 'white' });
    // Black pawn at row 5, col 3 — attacks row 6 col 2 and row 6 col 4 (pawn attacks diagonally forward)
    // For black, forward is increasing row, so row 5 pawn attacks row 6
    placePiece(board, 5, 3, { type: 'pawn', color: 'black' });
    expect(isKingInCheck(board, 'white')).toBe(true);
  });

  it('detects check from black pawn (other diagonal)', () => {
    const board = createEmptyBoard();
    placePiece(board, 6, 4, { type: 'king', color: 'white' });
    placePiece(board, 5, 5, { type: 'pawn', color: 'black' });
    expect(isKingInCheck(board, 'white')).toBe(true);
  });

  it('does NOT detect check from black pawn directly in front (no diagonal attack)', () => {
    const board = createEmptyBoard();
    placePiece(board, 6, 4, { type: 'king', color: 'white' });
    placePiece(board, 5, 4, { type: 'pawn', color: 'black' });
    expect(isKingInCheck(board, 'white')).toBe(false);
  });

  it('detects check from white pawn on black king (row 1, pawn at row 2)', () => {
    // White pawn at row r attacks row r-1 (white moves upward, decreasing row)
    const board = createEmptyBoard();
    placePiece(board, 1, 4, { type: 'king', color: 'black' });
    // White pawn at row 2, col 3: attacks row 1 col 2 and row 1 col 4
    placePiece(board, 2, 3, { type: 'pawn', color: 'white' });
    expect(isKingInCheck(board, 'black')).toBe(true);
  });

  it('detects check from white pawn on black king (other diagonal)', () => {
    const board = createEmptyBoard();
    placePiece(board, 1, 4, { type: 'king', color: 'black' });
    placePiece(board, 2, 5, { type: 'pawn', color: 'white' });
    expect(isKingInCheck(board, 'black')).toBe(true);
  });

  it('detects check from enemy king (adjacent square)', () => {
    const board = createEmptyBoard();
    placePiece(board, 4, 4, { type: 'king', color: 'white' });
    placePiece(board, 4, 5, { type: 'king', color: 'black' });
    expect(isKingInCheck(board, 'white')).toBe(true);
  });
});

describe('isSquareAttacked', () => {
  it('detects rook attacking a square', () => {
    const board = createEmptyBoard();
    placePiece(board, 3, 0, { type: 'rook', color: 'black' });
    expect(isSquareAttacked(board, { row: 3, col: 7 }, 'black')).toBe(true);
  });

  it('detects knight attacking a square', () => {
    const board = createEmptyBoard();
    placePiece(board, 0, 0, { type: 'knight', color: 'white' });
    expect(isSquareAttacked(board, { row: 2, col: 1 }, 'white')).toBe(true);
  });

  it('pawn attacks diagonally forward (black pawn)', () => {
    const board = createEmptyBoard();
    // Black pawn at row 3 attacks row 4 diagonals
    placePiece(board, 3, 3, { type: 'pawn', color: 'black' });
    expect(isSquareAttacked(board, { row: 4, col: 2 }, 'black')).toBe(true);
    expect(isSquareAttacked(board, { row: 4, col: 4 }, 'black')).toBe(true);
    expect(isSquareAttacked(board, { row: 4, col: 3 }, 'black')).toBe(false);
  });

  it('pawn attacks diagonally forward (white pawn)', () => {
    const board = createEmptyBoard();
    // White pawn at row 4 attacks row 3 diagonals
    placePiece(board, 4, 3, { type: 'pawn', color: 'white' });
    expect(isSquareAttacked(board, { row: 3, col: 2 }, 'white')).toBe(true);
    expect(isSquareAttacked(board, { row: 3, col: 4 }, 'white')).toBe(true);
    expect(isSquareAttacked(board, { row: 3, col: 3 }, 'white')).toBe(false);
  });

  it('square not attacked when no pieces threaten it', () => {
    const board = createEmptyBoard();
    placePiece(board, 0, 0, { type: 'rook', color: 'black' });
    expect(isSquareAttacked(board, { row: 7, col: 7 }, 'black')).toBe(false);
  });
});

describe('findKingPosition', () => {
  it('finds white king on initial board', () => {
    const board = createInitialBoard();
    const pos = findKingPosition(board, 'white');
    expect(pos).toEqual({ row: 7, col: 4 });
  });

  it('finds black king on initial board', () => {
    const board = createInitialBoard();
    const pos = findKingPosition(board, 'black');
    expect(pos).toEqual({ row: 0, col: 4 });
  });

  it('finds king at custom position', () => {
    const board = createEmptyBoard();
    placePiece(board, 3, 5, { type: 'king', color: 'white' });
    const pos = findKingPosition(board, 'white');
    expect(pos).toEqual({ row: 3, col: 5 });
  });
});

describe('getLegalMoves - filters moves leaving king in check', () => {
  it('filters out moves that would leave own king in check', () => {
    // White king at e1 (7,4), white rook at e2 (6,4), black rook at e8 (0,4)
    // The white rook at e2 is pinned along the e-file; moving it sideways would expose the king
    const board = createEmptyBoard();
    placePiece(board, 7, 4, { type: 'king', color: 'white' });
    placePiece(board, 6, 4, { type: 'rook', color: 'white' });
    placePiece(board, 0, 4, { type: 'rook', color: 'black' });

    const castlingRights = {
      whiteKingside: false,
      whiteQueenside: false,
      blackKingside: false,
      blackQueenside: false,
    };

    const legalMoves = getLegalMoves(board, { row: 6, col: 4 }, null, castlingRights);

    // The pinned rook should only be allowed to move along the e-file (col 4), not sideways
    const illegalMoves = legalMoves.filter(m => m.to.col !== 4);
    expect(illegalMoves).toHaveLength(0);
  });

  it('allows moves that keep king safe', () => {
    const board = createEmptyBoard();
    placePiece(board, 7, 4, { type: 'king', color: 'white' });
    // No threats
    const castlingRights = {
      whiteKingside: false,
      whiteQueenside: false,
      blackKingside: false,
      blackQueenside: false,
    };
    const legalMoves = getLegalMoves(board, { row: 7, col: 4 }, null, castlingRights);
    expect(legalMoves.length).toBeGreaterThan(0);
  });
});

describe('getGameStatus - checkmate detection', () => {
  it('detects scholar\'s mate (black is checkmated)', () => {
    // Set up a board with black in checkmate
    // Back-rank mate equivalent: black king at a8 (0,0), white queen at a7 (1,0), white rook at h8 (0,7)
    const board = createEmptyBoard();
    placePiece(board, 0, 0, { type: 'king', color: 'black' });
    placePiece(board, 1, 0, { type: 'queen', color: 'white' });
    placePiece(board, 0, 7, { type: 'rook', color: 'white' });
    // black king is at corner (0,0):
    // queen at (1,0) covers (0,0) horizontally and (0,1) diagonally
    // rook at (0,7) covers entire row 0
    // black king cannot move anywhere

    const state: GameState = {
      board,
      activeColor: 'black',
      castlingRights: {
        whiteKingside: false,
        whiteQueenside: false,
        blackKingside: false,
        blackQueenside: false,
      },
      enPassantTarget: null,
      moveHistory: [],
      status: 'active',
    };

    const result = getGameStatus(state);
    expect(result.status).toBe('checkmate');
  });

  it('detects white king in checkmate (back rank mate)', () => {
    // White king at h1 (7,7), black rook at a1 (7,0), black queen at g2 (6,6)
    // White king is trapped in the corner
    const board = createEmptyBoard();
    placePiece(board, 7, 7, { type: 'king', color: 'white' });
    placePiece(board, 7, 0, { type: 'rook', color: 'black' });
    // rook covers rank 1, queen at (6,6) covers (7,7) diagonally and (7,6) and (6,7)
    placePiece(board, 6, 6, { type: 'queen', color: 'black' });
    // white king can't go to (7,6) covered by queen, (6,7) covered by queen, (6,6) is queen itself
    // rook covers row 7

    const state: GameState = {
      board,
      activeColor: 'white',
      castlingRights: {
        whiteKingside: false,
        whiteQueenside: false,
        blackKingside: false,
        blackQueenside: false,
      },
      enPassantTarget: null,
      moveHistory: [],
      status: 'active',
    };

    const result = getGameStatus(state);
    expect(result.status).toBe('checkmate');
  });

  it('detects simple checkmate: lone king cornered by two rooks', () => {
    // Black king at a8 (0,0), white rooks at b6 (2,1) and a6 (2,0) => confine to row 0 and col 0
    // Actually let's use: black king at (0,0), white rook at (1, 2) and (2, 1) won't work easily
    // Simple: black king at (0,0), white queen at (1,1), white king at (2,2)
    const board = createEmptyBoard();
    placePiece(board, 0, 0, { type: 'king', color: 'black' });
    // Queen at (1,1) attacks (0,0),(0,1),(1,0) — all escape squares
    placePiece(board, 1, 1, { type: 'queen', color: 'white' });
    // We need to verify (0,0) is in check, (0,1) and (1,0) are covered
    // Queen at (1,1): attacks diagonally (0,0)=king, (0,2),(2,0),(2,2)
    //                 attacks horizontally (1,0),(1,2),...
    //                 attacks vertically (0,1),(2,1),...
    // So (0,0) in check from queen, (0,1) covered by queen vertically, (1,0) covered by queen horizontally
    // King can't capture queen at (1,1) because we need it protected
    placePiece(board, 2, 0, { type: 'rook', color: 'white' }); // protects col 0 so (1,0) also covered by rook row

    const state: GameState = {
      board,
      activeColor: 'black',
      castlingRights: {
        whiteKingside: false,
        whiteQueenside: false,
        blackKingside: false,
        blackQueenside: false,
      },
      enPassantTarget: null,
      moveHistory: [],
      status: 'active',
    };

    const result = getGameStatus(state);
    expect(result.status).toBe('checkmate');
  });
});

describe('getGameStatus - stalemate detection', () => {
  it('detects stalemate: black king in corner with no legal moves, not in check', () => {
    // Black king at a8 (0,0), white queen at b6 (2,1), white king at c6 (2,2)
    // Queen at (2,1) doesn't attack (0,0) directly
    // King at (0,0): can go to (0,1) or (1,0) or (1,1)
    // We need all those covered without putting king in check at (0,0)
    // White queen at (2,1): attacks (1,1) diagonally, (1,0) hmm no
    // Let's use: black king at (0,0), white queen at (1,2) which covers (0,1),(1,1) and row/col
    // queen at (1,2) covers: (0,1),(0,2),(0,3)... vertically; (1,0),(1,1),(1,3)... horizontally; diagonals (0,1) wait
    // queen (1,2): row 1 covers (1,0),(1,1),(1,3)...; col 2 covers (0,2),(2,2)...; diagonals: (0,1),(2,3),(0,3),(2,1)
    // So (0,1) covered, (1,0) covered, (1,1) covered by queen
    // Black king at (0,0) is NOT attacked by queen (queen at (1,2) diagonal hits (0,1) and (0,3) not (0,0))
    // Black king cannot move to (0,1) [covered], (1,0) [covered], (1,1) [covered]
    // This is stalemate!
    const board = createEmptyBoard();
    placePiece(board, 0, 0, { type: 'king', color: 'black' });
    placePiece(board, 1, 2, { type: 'queen', color: 'white' });
    // Add white king to make it valid (required by rules, though our engine may not need it)
    placePiece(board, 3, 3, { type: 'king', color: 'white' });

    const state: GameState = {
      board,
      activeColor: 'black',
      castlingRights: {
        whiteKingside: false,
        whiteQueenside: false,
        blackKingside: false,
        blackQueenside: false,
      },
      enPassantTarget: null,
      moveHistory: [],
      status: 'active',
    };

    const result = getGameStatus(state);
    expect(result.status).toBe('stalemate');
  });

  it('detects stalemate with black king at corner and surrounding covered squares', () => {
    // Classic stalemate: black king at h8 (0,7), white queen at f7 (1,5), white king somewhere safe
    // Queen at (1,5): row covers (1,0)...(1,7); col covers (0,5),(2,5)...; diagonals: (0,6),(2,4),(0,4),(2,6)
    // Black king at (0,7): can go to (0,6) or (1,7) or (1,6)
    // (0,6) covered by queen diagonal from (1,5)? queen diagonals from (1,5): (0,4),(0,6),(2,4),(2,6) yes (0,6) covered
    // (1,6) covered by queen row yes
    // (1,7) covered by queen row yes
    // king at (0,7) attacked? queen at (1,5): not same row (row 0 vs row 1), not same col (col 7 vs col 5)
    //   diagonal check: |row diff|=1, |col diff|=2, not diagonal. So (0,7) not attacked. Stalemate!
    const board = createEmptyBoard();
    placePiece(board, 0, 7, { type: 'king', color: 'black' });
    placePiece(board, 1, 5, { type: 'queen', color: 'white' });
    placePiece(board, 3, 4, { type: 'king', color: 'white' });

    const state: GameState = {
      board,
      activeColor: 'black',
      castlingRights: {
        whiteKingside: false,
        whiteQueenside: false,
        blackKingside: false,
        blackQueenside: false,
      },
      enPassantTarget: null,
      moveHistory: [],
      status: 'active',
    };

    const result = getGameStatus(state);
    expect(result.status).toBe('stalemate');
  });
});

describe('getGameStatus - active/check states', () => {
  it('returns active status at game start', () => {
    const state = createGameState();
    const result = getGameStatus(state);
    expect(result.status).toBe('active');
  });

  it('returns check status when king is in check but has legal moves', () => {
    // White king at e1 (7,4), black rook at e8 (0,4) — king in check but can move sideways
    const board = createEmptyBoard();
    placePiece(board, 7, 4, { type: 'king', color: 'white' });
    placePiece(board, 0, 4, { type: 'rook', color: 'black' });
    placePiece(board, 0, 0, { type: 'king', color: 'black' });

    const state: GameState = {
      board,
      activeColor: 'white',
      castlingRights: {
        whiteKingside: false,
        whiteQueenside: false,
        blackKingside: false,
        blackQueenside: false,
      },
      enPassantTarget: null,
      moveHistory: [],
      status: 'active',
    };

    const result = getGameStatus(state);
    expect(result.status).toBe('check');
  });

  it('returns active when no check and legal moves exist', () => {
    const board = createEmptyBoard();
    placePiece(board, 7, 4, { type: 'king', color: 'white' });
    placePiece(board, 0, 0, { type: 'king', color: 'black' });

    const state: GameState = {
      board,
      activeColor: 'white',
      castlingRights: {
        whiteKingside: false,
        whiteQueenside: false,
        blackKingside: false,
        blackQueenside: false,
      },
      enPassantTarget: null,
      moveHistory: [],
      status: 'active',
    };

    const result = getGameStatus(state);
    expect(result.status).toBe('active');
  });
});

describe('getGameStatus - checkmate takes priority over stalemate', () => {
  it('when in check with no legal moves, returns checkmate not stalemate', () => {
    // Fool's mate equivalent: black king cornered and in check
    const board = createEmptyBoard();
    placePiece(board, 0, 0, { type: 'king', color: 'black' });
    // Attack (0,0) with rook on row 0
    placePiece(board, 0, 7, { type: 'rook', color: 'white' });
    // Block all escapes: queen covers (1,0) and (0,1)
    placePiece(board, 2, 1, { type: 'queen', color: 'white' });
    // queen at (2,1): diagonals (1,0),(1,2),(3,0),(3,2); col covers (0,1),(1,1),...; row covers (2,0),(2,2),...
    // (0,1) covered by queen col, (1,0) covered by queen diagonal, (1,1) covered by queen diagonal
    // rook at (0,7) covers row 0 so (0,0) in check and (0,1) also in row 0

    const state: GameState = {
      board,
      activeColor: 'black',
      castlingRights: {
        whiteKingside: false,
        whiteQueenside: false,
        blackKingside: false,
        blackQueenside: false,
      },
      enPassantTarget: null,
      moveHistory: [],
      status: 'active',
    };

    const result = getGameStatus(state);
    expect(result.status).toBe('checkmate');
  });
});

describe('createInitialBoard', () => {
  it('places black pieces on rows 0-1', () => {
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

  it('places white pieces on rows 6-7', () => {
    const board = createInitialBoard();
    // Row 7: white back rank
    expect(board[7][0]).toEqual({ type: 'rook', color: 'white' });
    expect(board[7][1]).toEqual({ type: 'knight', color: 'white' });
    expect(board[7][2]).toEqual({ type: 'bishop', color: 'white' });
    expect(board[7][3]).toEqual({ type: 'queen', color: 'white' });
    expect(board[7][4]).toEqual({ type: 'king', color: 'white' });
    expect(board[7][5]).toEqual({ type: 'bishop', color: 'white' });
    expect(board[7][6]).toEqual({ type: 'knight', color: 'white' });
    expect(board[7][7]).toEqual({ type: 'rook', color: 'white' });
    // Row 6: white pawns
    for (let col = 0; col < 8; col++) {
      expect(board[6][col]).toEqual({ type: 'pawn', color: 'white' });
    }
  });

  it('leaves rows 2-5 empty', () => {
    const board = createInitialBoard();
    for (let row = 2; row <= 5; row++) {
      for (let col = 0; col < 8; col++) {
        expect(board[row][col]).toBeNull();
      }
    }
  });

  it('has exactly 32 pieces', () => {
    const board = createInitialBoard();
    let count = 0;
    for (let row = 0; row < 8; row++) {
      for (let col = 0; col < 8; col++) {
        if (board[row][col] !== null) count++;
      }
    }
    expect(count).toBe(32);
  });
});