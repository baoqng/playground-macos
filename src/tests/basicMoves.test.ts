// bloom-deps: vitest@^1

import { describe, it, expect, beforeEach } from 'vitest';
import {
  Board,
  Piece,
  Position,
  Move,
  CastlingRights,
  PieceType,
  PieceColor,
} from '../types';
import { getPseudoLegalMoves } from '../moveGeneration';

// Helper: create an empty 8x8 board
function emptyBoard(): Board {
  return Array.from({ length: 8 }, () => Array(8).fill(null));
}

// Helper: place a piece on the board
function placePiece(board: Board, row: number, col: number, type: PieceType, color: PieceColor): void {
  board[row][col] = { type, color };
}

// Helper: default castling rights (all false for most tests)
function noCastling(): CastlingRights {
  return {
    whiteKingside: false,
    whiteQueenside: false,
    blackKingside: false,
    blackQueenside: false,
  };
}

// Helper: full castling rights
function fullCastling(): CastlingRights {
  return {
    whiteKingside: true,
    whiteQueenside: true,
    blackKingside: true,
    blackQueenside: true,
  };
}

// Helper: extract destination squares from moves
function toSquares(moves: Move[]): Array<{ row: number; col: number }> {
  return moves.map(({ to }) => ({ row: to.row, col: to.col }));
}

// Helper: check if a specific square is in moves
function hasMove(moves: Move[], row: number, col: number): boolean {
  return moves.some((m) => m.to.row === row && m.to.col === col);
}

// Helper: check move count
function moveCount(moves: Move[]): number {
  return moves.length;
}

// ─── PAWN TESTS ───────────────────────────────────────────────────────────────

describe('Pawn move generation', () => {
  describe('White pawn', () => {
    it('single advance from non-start row', () => {
      const board = emptyBoard();
      // White pawn at row 4, col 4 (not start row)
      placePiece(board, 4, 4, 'pawn', 'white');
      const moves = getPseudoLegalMoves(board, { row: 4, col: 4 }, null, noCastling());
      expect(hasMove(moves, 3, 4)).toBe(true); // row decreases for white
      expect(hasMove(moves, 2, 4)).toBe(false); // no double advance from non-start
    });

    it('single and double advance from start row (row 6)', () => {
      const board = emptyBoard();
      placePiece(board, 6, 3, 'pawn', 'white');
      const moves = getPseudoLegalMoves(board, { row: 6, col: 3 }, null, noCastling());
      expect(hasMove(moves, 5, 3)).toBe(true);  // single advance
      expect(hasMove(moves, 4, 3)).toBe(true);  // double advance
    });

    it('double advance blocked if intermediate square occupied', () => {
      const board = emptyBoard();
      placePiece(board, 6, 3, 'pawn', 'white');
      placePiece(board, 5, 3, 'pawn', 'black'); // blocker
      const moves = getPseudoLegalMoves(board, { row: 6, col: 3 }, null, noCastling());
      expect(hasMove(moves, 5, 3)).toBe(false);
      expect(hasMove(moves, 4, 3)).toBe(false);
    });

    it('double advance blocked if destination square occupied', () => {
      const board = emptyBoard();
      placePiece(board, 6, 3, 'pawn', 'white');
      placePiece(board, 4, 3, 'pawn', 'black'); // blocker at double-advance square
      const moves = getPseudoLegalMoves(board, { row: 6, col: 3 }, null, noCastling());
      expect(hasMove(moves, 5, 3)).toBe(true);  // single still possible
      expect(hasMove(moves, 4, 3)).toBe(false); // double blocked
    });

    it('single advance blocked by friendly piece', () => {
      const board = emptyBoard();
      placePiece(board, 4, 4, 'pawn', 'white');
      placePiece(board, 3, 4, 'rook', 'white'); // friendly blocker ahead
      const moves = getPseudoLegalMoves(board, { row: 4, col: 4 }, null, noCastling());
      expect(hasMove(moves, 3, 4)).toBe(false);
    });

    it('diagonal capture of enemy piece', () => {
      const board = emptyBoard();
      placePiece(board, 4, 4, 'pawn', 'white');
      placePiece(board, 3, 3, 'pawn', 'black'); // enemy to left diagonal
      placePiece(board, 3, 5, 'pawn', 'black'); // enemy to right diagonal
      const moves = getPseudoLegalMoves(board, { row: 4, col: 4 }, null, noCastling());
      expect(hasMove(moves, 3, 3)).toBe(true);
      expect(hasMove(moves, 3, 5)).toBe(true);
    });

    it('no diagonal move without enemy piece', () => {
      const board = emptyBoard();
      placePiece(board, 4, 4, 'pawn', 'white');
      const moves = getPseudoLegalMoves(board, { row: 4, col: 4 }, null, noCastling());
      expect(hasMove(moves, 3, 3)).toBe(false);
      expect(hasMove(moves, 3, 5)).toBe(false);
    });

    it('no diagonal capture of friendly piece', () => {
      const board = emptyBoard();
      placePiece(board, 4, 4, 'pawn', 'white');
      placePiece(board, 3, 3, 'rook', 'white'); // friendly — no capture
      const moves = getPseudoLegalMoves(board, { row: 4, col: 4 }, null, noCastling());
      expect(hasMove(moves, 3, 3)).toBe(false);
    });

    it('en passant capture to the left', () => {
      const board = emptyBoard();
      placePiece(board, 3, 4, 'pawn', 'white');
      placePiece(board, 3, 3, 'pawn', 'black'); // en passant target pawn
      const enPassantTarget: Position = { row: 2, col: 3 };
      const moves = getPseudoLegalMoves(board, { row: 3, col: 4 }, enPassantTarget, noCastling());
      const epMove = moves.find((m) => m.isEnPassant === true);
      expect(epMove).toBeDefined();
      if (epMove) {
        expect(epMove.to.row).toBe(2);
        expect(epMove.to.col).toBe(3);
      }
    });

    it('en passant capture to the right', () => {
      const board = emptyBoard();
      placePiece(board, 3, 4, 'pawn', 'white');
      placePiece(board, 3, 5, 'pawn', 'black');
      const enPassantTarget: Position = { row: 2, col: 5 };
      const moves = getPseudoLegalMoves(board, { row: 3, col: 4 }, enPassantTarget, noCastling());
      const epMove = moves.find((m) => m.isEnPassant === true);
      expect(epMove).toBeDefined();
      if (epMove) {
        expect(epMove.to.row).toBe(2);
        expect(epMove.to.col).toBe(5);
      }
    });

    it('promotion flag set when white pawn reaches row 0', () => {
      const board = emptyBoard();
      placePiece(board, 1, 4, 'pawn', 'white');
      const moves = getPseudoLegalMoves(board, { row: 1, col: 4 }, null, noCastling());
      const promoMove = moves.find((m) => m.to.row === 0 && m.to.col === 4);
      expect(promoMove).toBeDefined();
      if (promoMove) {
        expect(promoMove.isPromotion).toBe(true);
      }
    });

    it('no moves at board edge (row 0, blocked)', () => {
      const board = emptyBoard();
      placePiece(board, 0, 4, 'pawn', 'white');
      // Already at top — no advances possible
      const moves = getPseudoLegalMoves(board, { row: 0, col: 4 }, null, noCastling());
      // No forward advance (would be row -1)
      expect(moves.filter((m) => m.to.row < 0).length).toBe(0);
    });
  });

  describe('Black pawn', () => {
    it('single advance from non-start row', () => {
      const board = emptyBoard();
      placePiece(board, 3, 4, 'pawn', 'black');
      const moves = getPseudoLegalMoves(board, { row: 3, col: 4 }, null, noCastling());
      expect(hasMove(moves, 4, 4)).toBe(true); // row increases for black
      expect(hasMove(moves, 5, 4)).toBe(false);
    });

    it('single and double advance from start row (row 1)', () => {
      const board = emptyBoard();
      placePiece(board, 1, 3, 'pawn', 'black');
      const moves = getPseudoLegalMoves(board, { row: 1, col: 3 }, null, noCastling());
      expect(hasMove(moves, 2, 3)).toBe(true);  // single
      expect(hasMove(moves, 3, 3)).toBe(true);  // double
    });

    it('double advance blocked if intermediate square occupied', () => {
      const board = emptyBoard();
      placePiece(board, 1, 3, 'pawn', 'black');
      placePiece(board, 2, 3, 'pawn', 'white');
      const moves = getPseudoLegalMoves(board, { row: 1, col: 3 }, null, noCastling());
      expect(hasMove(moves, 2, 3)).toBe(false);
      expect(hasMove(moves, 3, 3)).toBe(false);
    });

    it('diagonal capture of enemy piece', () => {
      const board = emptyBoard();
      placePiece(board, 3, 4, 'pawn', 'black');
      placePiece(board, 4, 3, 'pawn', 'white');
      placePiece(board, 4, 5, 'pawn', 'white');
      const moves = getPseudoLegalMoves(board, { row: 3, col: 4 }, null, noCastling());
      expect(hasMove(moves, 4, 3)).toBe(true);
      expect(hasMove(moves, 4, 5)).toBe(true);
    });

    it('en passant capture', () => {
      const board = emptyBoard();
      placePiece(board, 4, 4, 'pawn', 'black');
      placePiece(board, 4, 5, 'pawn', 'white');
      const enPassantTarget: Position = { row: 5, col: 5 };
      const moves = getPseudoLegalMoves(board, { row: 4, col: 4 }, enPassantTarget, noCastling());
      const epMove = moves.find((m) => m.isEnPassant === true);
      expect(epMove).toBeDefined();
      if (epMove) {
        expect(epMove.to.row).toBe(5);
        expect(epMove.to.col).toBe(5);
      }
    });

    it('promotion flag set when black pawn reaches row 7', () => {
      const board = emptyBoard();
      placePiece(board, 6, 4, 'pawn', 'black');
      const moves = getPseudoLegalMoves(board, { row: 6, col: 4 }, null, noCastling());
      const promoMove = moves.find((m) => m.to.row === 7 && m.to.col === 4);
      expect(promoMove).toBeDefined();
      if (promoMove) {
        expect(promoMove.isPromotion).toBe(true);
      }
    });
  });
});

// ─── ROOK TESTS ───────────────────────────────────────────────────────────────

describe('Rook move generation', () => {
  it('rook in center — all 4 directions open', () => {
    const board = emptyBoard();
    placePiece(board, 4, 4, 'rook', 'white');
    const moves = getPseudoLegalMoves(board, { row: 4, col: 4 }, null, noCastling());
    // Up: rows 0-3 col 4
    for (let r = 0; r <= 3; r++) {
      expect(hasMove(moves, r, 4)).toBe(true);
    }
    // Down: rows 5-7 col 4
    for (let r = 5; r <= 7; r++) {
      expect(hasMove(moves, r, 4)).toBe(true);
    }
    // Left: row 4 cols 0-3
    for (let c = 0; c <= 3; c++) {
      expect(hasMove(moves, 4, c)).toBe(true);
    }
    // Right: row 4 cols 5-7
    for (let c = 5; c <= 7; c++) {
      expect(hasMove(moves, 4, c)).toBe(true);
    }
    expect(moveCount(moves)).toBe(14);
  });

  it('rook blocked by friendly piece — cannot pass through', () => {
    const board = emptyBoard();
    placePiece(board, 4, 4, 'rook', 'white');
    placePiece(board, 4, 6, 'rook', 'white'); // friendly blocker to the right
    const moves = getPseudoLegalMoves(board, { row: 4, col: 4 }, null, noCastling());
    expect(hasMove(moves, 4, 5)).toBe(true);  // one step right OK
    expect(hasMove(moves, 4, 6)).toBe(false); // cannot capture friendly
    expect(hasMove(moves, 4, 7)).toBe(false); // blocked behind
  });

  it('rook captures enemy piece — stops after capture', () => {
    const board = emptyBoard();
    placePiece(board, 4, 4, 'rook', 'white');
    placePiece(board, 4, 6, 'rook', 'black'); // enemy
    const moves = getPseudoLegalMoves(board, { row: 4, col: 4 }, null, noCastling());
    expect(hasMove(moves, 4, 5)).toBe(true);
    expect(hasMove(moves, 4, 6)).toBe(true);  // can capture
    expect(hasMove(moves, 4, 7)).toBe(false); // cannot go past
  });

  it('rook in corner (0,0) has 14 squares', () => {
    const board = emptyBoard();
    placePiece(board, 0, 0, 'rook', 'white');
    const moves = getPseudoLegalMoves(board, { row: 0, col: 0 }, null, noCastling());
    expect(moveCount(moves)).toBe(14);
  });

  it('rook at board edge (row 0) moves only down and left/right', () => {
    const board = emptyBoard();
    placePiece(board, 0, 4, 'rook', 'white');
    const moves = getPseudoLegalMoves(board, { row: 0, col: 4 }, null, noCastling());
    // No moves with row < 0
    expect(moves.every((m) => m.to.row >= 0)).toBe(true);
  });
});

// ─── KNIGHT TESTS ─────────────────────────────────────────────────────────────

describe('Knight move generation', () => {
  it('knight in center has up to 8 moves', () => {
    const board = emptyBoard();
    placePiece(board, 4, 4, 'knight', 'white');
    const moves = getPseudoLegalMoves(board, { row: 4, col: 4 }, null, noCastling());
    expect(moveCount(moves)).toBe(8);
    // All 8 L-shape targets
    const expected = [
      [2, 3], [2, 5], [3, 2], [3, 6],
      [5, 2], [5, 6], [6, 3], [6, 5],
    ];
    for (const [r, c] of expected) {
      expect(hasMove(moves, r, c)).toBe(true);
    }
  });

  it('knight in corner (0,0) has only 2 moves', () => {
    const board = emptyBoard();
    placePiece(board, 0, 0, 'knight', 'white');
    const moves = getPseudoLegalMoves(board, { row: 0, col: 0 }, null, noCastling());
    expect(moveCount(moves)).toBe(2);
    expect(hasMove(moves, 1, 2)).toBe(true);
    expect(hasMove(moves, 2, 1)).toBe(true);
  });

  it('knight cannot land on friendly piece', () => {
    const board = emptyBoard();
    placePiece(board, 4, 4, 'knight', 'white');
    placePiece(board, 2, 3, 'pawn', 'white');
    const moves = getPseudoLegalMoves(board, { row: 4, col: 4 }, null, noCastling());
    expect(hasMove(moves, 2, 3)).toBe(false);
    expect(moveCount(moves)).toBe(7);
  });

  it('knight can capture enemy piece', () => {
    const board = emptyBoard();
    placePiece(board, 4, 4, 'knight', 'white');
    placePiece(board, 2, 3, 'pawn', 'black');
    const moves = getPseudoLegalMoves(board, { row: 4, col: 4 }, null, noCastling());
    expect(hasMove(moves, 2, 3)).toBe(true);
  });

  it('knight jumps over pieces', () => {
    const board = emptyBoard();
    placePiece(board, 4, 4, 'knight', 'white');
    // Fill all adjacent squares to verify knight still moves
    for (let dr = -1; dr <= 1; dr++) {
      for (let dc = -1; dc <= 1; dc++) {
        if (dr !== 0 || dc !== 0) {
          placePiece(board, 4 + dr, 4 + dc, 'pawn', 'white');
        }
      }
    }
    const moves = getPseudoLegalMoves(board, { row: 4, col: 4 }, null, noCastling());
    expect(moveCount(moves)).toBe(8);
  });

  it('knight at edge (row 0, col 4) has limited moves', () => {
    const board = emptyBoard();
    placePiece(board, 0, 4, 'knight', 'white');
    const moves = getPseudoLegalMoves(board, { row: 0, col: 4 }, null, noCastling());
    expect(moveCount(moves)).toBe(4);
    expect(hasMove(moves, 1, 2)).toBe(true);
    expect(hasMove(moves, 1, 6)).toBe(true);
    expect(hasMove(moves, 2, 3)).toBe(true);
    expect(hasMove(moves, 2, 5)).toBe(true);
  });
});

// ─── BISHOP TESTS ─────────────────────────────────────────────────────────────

describe('Bishop move generation', () => {
  it('bishop in center has 13 moves on empty board', () => {
    const board = emptyBoard();
    placePiece(board, 4, 4, 'bishop', 'white');
    const moves = getPseudoLegalMoves(board, { row: 4, col: 4 }, null, noCastling());
    expect(moveCount(moves)).toBe(13);
  });

  it('bishop moves along all 4 diagonals', () => {
    const board = emptyBoard();
    placePiece(board, 4, 4, 'bishop', 'white');
    const moves = getPseudoLegalMoves(board, { row: 4, col: 4 }, null, noCastling());
    // NW diagonal: (3,3), (2,2), (1,1), (0,0)
    expect(hasMove(moves, 3, 3)).toBe(true);
    expect(hasMove(moves, 2, 2)).toBe(true);
    expect(hasMove(moves, 1, 1)).toBe(true);
    expect(hasMove(moves, 0, 0)).toBe(true);
    // NE diagonal: (3,5), (2,6), (1,7)
    expect(hasMove(moves, 3, 5)).toBe(true);
    expect(hasMove(moves, 2, 6)).toBe(true);
    expect(hasMove(moves, 1, 7)).toBe(true);
    // SW diagonal: (5,3), (6,2), (7,1)
    expect(hasMove(moves, 5, 3)).toBe(true);
    expect(hasMove(moves, 6, 2)).toBe(true);
    expect(hasMove(moves, 7, 1)).toBe(true);
    // SE diagonal: (5,5), (6,6), (7,7)
    expect(hasMove(moves, 5, 5)).toBe(true);
    expect(hasMove(moves, 6, 6)).toBe(true);
    expect(hasMove(moves, 7, 7)).toBe(true);
  });

  it('bishop blocked by friendly piece', () => {
    const board = emptyBoard();
    placePiece(board, 4, 4, 'bishop', 'white');
    placePiece(board, 2, 2, 'pawn', 'white');
    const moves = getPseudoLegalMoves(board, { row: 4, col: 4 }, null, noCastling());
    expect(hasMove(moves, 3, 3)).toBe(true);  // one step NW OK
    expect(hasMove(moves, 2, 2)).toBe(false); // friendly — blocked
    expect(hasMove(moves, 1, 1)).toBe(false); // behind blocker
    expect(hasMove(moves, 0, 0)).toBe(false);
  });

  it('bishop captures enemy piece — stops after', () => {
    const board = emptyBoard();
    placePiece(board, 4, 4, 'bishop', 'white');
    placePiece(board, 2, 2, 'pawn', 'black');
    const moves = getPseudoLegalMoves(board, { row: 4, col: 4 }, null, noCastling());
    expect(hasMove(moves, 3, 3)).toBe(true);
    expect(hasMove(moves, 2, 2)).toBe(true);  // capture
    expect(hasMove(moves, 1, 1)).toBe(false); // cannot go past
  });

  it('bishop in corner (0,0) has 7 moves', () => {
    const board = emptyBoard();
    placePiece(board, 0, 0, 'bishop', 'white');
    const moves = getPseudoLegalMoves(board, { row: 0, col: 0 }, null, noCastling());
    expect(moveCount(moves)).toBe(7);
  });
});

// ─── QUEEN TESTS ──────────────────────────────────────────────────────────────

describe('Queen move generation', () => {
  it('queen in center has 27 moves on empty board', () => {
    const board = emptyBoard();
    placePiece(board, 4, 4, 'queen', 'white');
    const moves = getPseudoLegalMoves(board, { row: 4, col: 4 }, null, noCastling());
    expect(moveCount(moves)).toBe(27);
  });

  it('queen combines rook and bishop moves', () => {
    const board = emptyBoard();
    placePiece(board, 4, 4, 'queen', 'white');
    const moves = getPseudoLegalMoves(board, { row: 4, col: 4 }, null, noCastling());
    // Rook directions
    expect(hasMove(moves, 0, 4)).toBe(true);
    expect(hasMove(moves, 7, 4)).toBe(true);
    expect(hasMove(moves, 4, 0)).toBe(true);
    expect(hasMove(moves, 4, 7)).toBe(true);
    // Bishop directions
    expect(hasMove(moves, 0, 0)).toBe(true);
    expect(hasMove(moves, 1, 7)).toBe(true);
    expect(hasMove(moves, 7, 1)).toBe(true);
    expect(hasMove(moves, 7, 7)).toBe(true);
  });

  it('queen blocked by friendly piece in one direction', () => {
    const board = emptyBoard();
    placePiece(board, 4, 4, 'queen', 'white');
    placePiece(board, 4, 6, 'rook', 'white');
    const moves = getPseudoLegalMoves(board, { row: 4, col: 4 }, null, noCastling());
    expect(hasMove(moves, 4, 5)).toBe(true);
    expect(hasMove(moves, 4, 6)).toBe(false);
    expect(hasMove(moves, 4, 7)).toBe(false);
  });

  it('queen captures enemy and stops', () => {
    const board = emptyBoard();
    placePiece(board, 4, 4, 'queen', 'white');
    placePiece(board, 4, 6, 'rook', 'black');
    const moves = getPseudoLegalMoves(board, { row: 4, col: 4 }, null, noCastling());
    expect(hasMove(moves, 4, 5)).toBe(true);
    expect(hasMove(moves, 4, 6)).toBe(true);
    expect(hasMove(moves, 4, 7)).toBe(false);
  });
});

// ─── KING TESTS ───────────────────────────────────────────────────────────────

describe('King move generation', () => {
  it('king in center has 8 moves on empty board', () => {
    const board = emptyBoard();
    placePiece(board, 4, 4, 'king', 'white');
    const moves = getPseudoLegalMoves(board, { row: 4, col: 4 }, null, noCastling());
    expect(moveCount(moves)).toBe(8);
    const expected = [
      [3, 3], [3, 4], [3, 5],
      [4, 3],         [4, 5],
      [5, 3], [5, 4], [5, 5],
    ];
    for (const [r, c] of expected) {
      expect(hasMove(moves, r, c)).toBe(true);
    }
  });

  it('king in corner (0,0) has 3 moves', () => {
    const board = emptyBoard();
    placePiece(board, 0, 0, 'king', 'white');
    const moves = getPseudoLegalMoves(board, { row: 0, col: 0 }, null, noCastling());
    expect(moveCount(moves)).toBe(3);
    expect(hasMove(moves, 0, 1)).toBe(true);
    expect(hasMove(moves, 1, 0)).toBe(true);
    expect(hasMove(moves, 1, 1)).toBe(true);
  });

  it('king cannot capture friendly piece', () => {
    const board = emptyBoard();
    placePiece(board, 4, 4, 'king', 'white');
    placePiece(board, 3, 4, 'pawn', 'white');
    const moves = getPseudoLegalMoves(board, { row: 4, col: 4 }, null, noCastling());
    expect(hasMove(moves, 3, 4)).toBe(false);
    expect(moveCount(moves)).toBe(7);
  });

  it('king can capture enemy piece', () => {
    const board = emptyBoard();
    placePiece(board, 4, 4, 'king', 'white');
    placePiece(board, 3, 4, 'pawn', 'black');
    const moves = getPseudoLegalMoves(board, { row: 4, col: 4 }, null, noCastling());
    expect(hasMove(moves, 3, 4)).toBe(true);
  });

  it('king at board edge (row 0) cannot move off board', () => {
    const board = emptyBoard();
    placePiece(board, 0, 4, 'king', 'white');
    const moves = getPseudoLegalMoves(board, { row: 0, col: 4 }, null, noCastling());
    expect(moves.every((m) => m.to.row >= 0 && m.to.row <= 7)).toBe(true);
    expect(moves.every((m) => m.to.col >= 0 && m.to.col <= 7)).toBe(true);
    expect(moveCount(moves)).toBe(5);
  });

  describe('Castling', () => {
    it('white kingside castling', () => {
      const board = emptyBoard();
      placePiece(board, 7, 4, 'king', 'white');
      placePiece(board, 7, 7, 'rook', 'white');
      const rights: CastlingRights = {
        whiteKingside: true,
        whiteQueenside: false,
        blackKingside: false,
        blackQueenside: false,
      };
      const moves = getPseudoLegalMoves(board, { row: 7, col: 4 }, null, rights);
      const castleMove = moves.find((m) => m.isCastling === true && m.to.col === 6);
      expect(castleMove).toBeDefined();
    });

    it('white queenside castling', () => {
      const board = emptyBoard();
      placePiece(board, 7, 4, 'king', 'white');
      placePiece(board, 7, 0, 'rook', 'white');
      const rights: CastlingRights = {
        whiteKingside: false,
        whiteQueenside: true,
        blackKingside: false,
        blackQueenside: false,
      };
      const moves = getPseudoLegalMoves(board, { row: 7, col: 4 }, null, rights);
      const castleMove = moves.find((m) => m.isCastling === true && m.to.col === 2);
      expect(castleMove).toBeDefined();
    });

    it('black kingside castling', () => {
      const board = emptyBoard();
      placePiece(board, 0, 4, 'king', 'black');
      placePiece(board, 0, 7, 'rook', 'black');
      const rights: CastlingRights = {
        whiteKingside: false,
        whiteQueenside: false,
        blackKingside: true,
        blackQueenside: false,
      };
      const moves = getPseudoLegalMoves(board, { row: 0, col: 4 }, null, rights);
      const castleMove = moves.find((m) => m.isCastling === true && m.to.col === 6);
      expect(castleMove).toBeDefined();
    });

    it('black queenside castling', () => {
      const board = emptyBoard();
      placePiece(board, 0, 4, 'king', 'black');
      placePiece(board, 0, 0, 'rook', 'black');
      const rights: CastlingRights = {
        whiteKingside: false,
        whiteQueenside: false,
        blackKingside: false,
        blackQueenside: true,
      };
      const moves = getPseudoLegalMoves(board, { row: 0, col: 4 }, null, rights);
      const castleMove = moves.find((m) => m.isCastling === true && m.to.col === 2);
      expect(castleMove).toBeDefined();
    });

    it('castling blocked by piece between king and rook', () => {
      const board = emptyBoard();
      placePiece(board, 7, 4, 'king', 'white');
      placePiece(board, 7, 7, 'rook', 'white');
      placePiece(board, 7, 6, 'bishop', 'white'); // blocks kingside
      const rights: CastlingRights = {
        whiteKingside: true,
        whiteQueenside: false,
        blackKingside: false,
        blackQueenside: false,
      };
      const moves = getPseudoLegalMoves(board, { row: 7, col: 4 }, null, rights);
      const castleMove = moves.find((m) => m.isCastling === true);
      expect(castleMove).toBeUndefined();
    });

    it('no castling when rights are false', () => {
      const board = emptyBoard();
      placePiece(board, 7, 4, 'king', 'white');
      placePiece(board, 7, 7, 'rook', 'white');
      const moves = getPseudoLegalMoves(board, { row: 7, col: 4 }, null, noCastling());
      const castleMove = moves.find((m) => m.isCastling === true);
      expect(castleMove).toBeUndefined();
    });
  });
});

// ─── BOARD EDGE BEHAVIOR ──────────────────────────────────────────────────────

describe('Board edge behavior', () => {
  it('no moves go off the board (row < 0 or row > 7)', () => {
    const pieces: Array<[PieceType, PieceColor]> = [
      ['rook', 'white'], ['bishop', 'white'], ['queen', 'white'],
      ['knight', 'white'], ['king', 'white'],
    ];
    const positions: Array<[number, number]> = [
      [0, 0], [0, 7], [7, 0], [7, 7], [0, 4], [7, 4], [4, 0], [4, 7],
    ];
    for (const [type, color] of pieces) {
      for (const [row, col] of positions) {
        const board = emptyBoard();
        placePiece(board, row, col, type, color);
        const moves = getPseudoLegalMoves(board, { row, col }, null, noCastling());
        for (const move of moves) {
          expect(move.to.row).toBeGreaterThanOrEqual(0);
          expect(move.to.row).toBeLessThanOrEqual(7);
          expect(move.to.col).toBeGreaterThanOrEqual(0);
          expect(move.to.col).toBeLessThanOrEqual(7);
        }
      }
    }
  });

  it('all moves have correct from position', () => {
    const board = emptyBoard();
    placePiece(board, 4, 4, 'queen', 'white');
    const pos: Position = { row: 4, col: 4 };
    const moves = getPseudoLegalMoves(board, pos, null, noCastling());
    for (const move of moves) {
      expect(move.from.row).toBe(4);
      expect(move.from.col).toBe(4);
    }
  });
});

// ─── BLOCKING BY FRIENDLY/ENEMY ──────────────────────────────────────────────

describe('Blocking behavior', () => {
  it('sliding piece (rook) surrounded by friendly pieces has 0 moves', () => {
    const board = emptyBoard();
    placePiece(board, 4, 4, 'rook', 'white');
    placePiece(board, 3, 4, 'pawn', 'white');
    placePiece(board, 5, 4, 'pawn', 'white');
    placePiece(board, 4, 3, 'pawn', 'white');
    placePiece(board, 4, 5, 'pawn', 'white');
    const moves = getPseudoLegalMoves(board, { row: 4, col: 4 }, null, noCastling());
    expect(moveCount(moves)).toBe(0);
  });

  it('sliding piece (bishop) surrounded by friendly pieces has 0 moves', () => {
    const board = emptyBoard();
    placePiece(board, 4, 4, 'bishop', 'white');
    placePiece(board, 3, 3, 'pawn', 'white');
    placePiece(board, 3, 5, 'pawn', 'white');
    placePiece(board, 5, 3, 'pawn', 'white');
    placePiece(board, 5, 5, 'pawn', 'white');
    const moves = getPseudoLegalMoves(board, { row: 4, col: 4 }, null, noCastling());
    expect(moveCount(moves)).toBe(0);
  });

  it('sliding piece (rook) surrounded by enemy pieces captures all 4', () => {
    const board = emptyBoard();
    placePiece(board, 4, 4, 'rook', 'white');
    placePiece(board, 3, 4, 'pawn', 'black');
    placePiece(board, 5, 4, 'pawn', 'black');
    placePiece(board, 4, 3, 'pawn', 'black');
    placePiece(board, 4, 5, 'pawn', 'black');
    const moves = getPseudoLegalMoves(board, { row: 4, col: 4 }, null, noCastling());
    expect(moveCount(moves)).toBe(4);
    expect(hasMove(moves, 3, 4)).toBe(true);
    expect(hasMove(moves, 5, 4)).toBe(true);
    expect(hasMove(moves, 4, 3)).toBe(true);
    expect(hasMove(moves, 4, 5)).toBe(true);
  });

  it('captured pieces are recorded in move.capturedPiece', () => {
    const board = emptyBoard();
    placePiece(board, 4, 4, 'rook', 'white');
    placePiece(board, 4, 6, 'bishop', 'black');
    const moves = getPseudoLegalMoves(board, { row: 4, col: 4 }, null, noCastling());
    const captureMove = moves.find((m) => m.to.row === 4 && m.to.col === 6);
    expect(captureMove).toBeDefined();
    if (captureMove) {
      expect(captureMove.capturedPiece).toBeDefined();
      expect(captureMove.capturedPiece?.type).toBe('bishop');
      expect(captureMove.capturedPiece?.color).toBe('black');
    }
  });
});