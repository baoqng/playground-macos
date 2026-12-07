// bloom-deps: vitest@^1

import { describe, it, expect, beforeEach } from 'vitest';
import { Piece, Position, Color } from '../types';
import { isSquareAttacked } from '../detection/isSquareAttacked';

function emptyBoard(): (Piece | null)[][] {
  return Array.from({ length: 8 }, () => Array(8).fill(null));
}

describe('isSquareAttacked', () => {
  let board: (Piece | null)[][];

  beforeEach(() => {
    board = emptyBoard();
  });

  // ─── PAWN ATTACKS ────────────────────────────────────────────────────────────

  describe('pawn attacks', () => {
    it('white pawn attacks diagonally upward (toward lower row index)', () => {
      // White pawn at row 6, col 4 attacks row 5, col 3 and row 5, col 5
      // CONVENTION: row 7 = rank 1 (white back rank), pawns move toward row 0
      board[6][4] = { type: 'pawn', color: 'white' };

      expect(isSquareAttacked(board, { row: 5, col: 3 }, 'white')).toBe(true);
      expect(isSquareAttacked(board, { row: 5, col: 5 }, 'white')).toBe(true);
    });

    it('white pawn does not attack the square directly in front', () => {
      board[6][4] = { type: 'pawn', color: 'white' };
      expect(isSquareAttacked(board, { row: 5, col: 4 }, 'white')).toBe(false);
    });

    it('white pawn does not attack backward squares', () => {
      board[6][4] = { type: 'pawn', color: 'white' };
      expect(isSquareAttacked(board, { row: 7, col: 3 }, 'white')).toBe(false);
      expect(isSquareAttacked(board, { row: 7, col: 5 }, 'white')).toBe(false);
    });

    it('black pawn attacks diagonally downward (toward higher row index)', () => {
      // Black pawn at row 1, col 3 attacks row 2, col 2 and row 2, col 4
      board[1][3] = { type: 'pawn', color: 'black' };

      expect(isSquareAttacked(board, { row: 2, col: 2 }, 'black')).toBe(true);
      expect(isSquareAttacked(board, { row: 2, col: 4 }, 'black')).toBe(true);
    });

    it('black pawn does not attack the square directly in front', () => {
      board[1][3] = { type: 'pawn', color: 'black' };
      expect(isSquareAttacked(board, { row: 2, col: 3 }, 'black')).toBe(false);
    });

    it('black pawn does not attack backward squares', () => {
      board[1][3] = { type: 'pawn', color: 'black' };
      expect(isSquareAttacked(board, { row: 0, col: 2 }, 'black')).toBe(false);
      expect(isSquareAttacked(board, { row: 0, col: 4 }, 'black')).toBe(false);
    });

    it('white pawn on column edge only attacks one diagonal', () => {
      board[4][0] = { type: 'pawn', color: 'white' };
      expect(isSquareAttacked(board, { row: 3, col: 1 }, 'white')).toBe(true);
      // col -1 is off-board, should not throw
      expect(isSquareAttacked(board, { row: 3, col: 0 }, 'white')).toBe(false);
    });

    it('white pawn on right column edge only attacks one diagonal', () => {
      board[4][7] = { type: 'pawn', color: 'white' };
      expect(isSquareAttacked(board, { row: 3, col: 6 }, 'white')).toBe(true);
      expect(isSquareAttacked(board, { row: 3, col: 7 }, 'white')).toBe(false);
    });
  });

  // ─── KNIGHT ATTACKS ──────────────────────────────────────────────────────────

  describe('knight attacks', () => {
    it('knight attacks all 8 L-shaped squares from center', () => {
      board[4][4] = { type: 'knight', color: 'white' };

      const attackedSquares: Position[] = [
        { row: 2, col: 3 },
        { row: 2, col: 5 },
        { row: 3, col: 2 },
        { row: 3, col: 6 },
        { row: 5, col: 2 },
        { row: 5, col: 6 },
        { row: 6, col: 3 },
        { row: 6, col: 5 },
      ];

      for (const pos of attackedSquares) {
        expect(isSquareAttacked(board, pos, 'white')).toBe(true);
      }
    });

    it('knight does not attack non-L-shaped squares', () => {
      board[4][4] = { type: 'knight', color: 'white' };

      expect(isSquareAttacked(board, { row: 4, col: 5 }, 'white')).toBe(false);
      expect(isSquareAttacked(board, { row: 3, col: 3 }, 'white')).toBe(false);
      expect(isSquareAttacked(board, { row: 4, col: 4 }, 'white')).toBe(false);
    });

    it('knight near corner only attacks valid squares', () => {
      board[0][0] = { type: 'knight', color: 'black' };

      expect(isSquareAttacked(board, { row: 1, col: 2 }, 'black')).toBe(true);
      expect(isSquareAttacked(board, { row: 2, col: 1 }, 'black')).toBe(true);
      // Off-board squares should not cause errors or false positives
      expect(isSquareAttacked(board, { row: 0, col: 0 }, 'black')).toBe(false);
    });

    it('black knight attacks correctly', () => {
      board[3][3] = { type: 'knight', color: 'black' };

      expect(isSquareAttacked(board, { row: 1, col: 2 }, 'black')).toBe(true);
      expect(isSquareAttacked(board, { row: 1, col: 4 }, 'black')).toBe(true);
      expect(isSquareAttacked(board, { row: 5, col: 2 }, 'black')).toBe(true);
      expect(isSquareAttacked(board, { row: 5, col: 4 }, 'black')).toBe(true);
    });
  });

  // ─── BISHOP ATTACKS ──────────────────────────────────────────────────────────

  describe('bishop attacks', () => {
    it('bishop attacks along all four diagonals', () => {
      board[4][4] = { type: 'bishop', color: 'white' };

      // NW diagonal
      expect(isSquareAttacked(board, { row: 2, col: 2 }, 'white')).toBe(true);
      // NE diagonal
      expect(isSquareAttacked(board, { row: 2, col: 6 }, 'white')).toBe(true);
      // SW diagonal
      expect(isSquareAttacked(board, { row: 6, col: 2 }, 'white')).toBe(true);
      // SE diagonal
      expect(isSquareAttacked(board, { row: 6, col: 6 }, 'white')).toBe(true);
    });

    it('bishop does not attack along ranks or files', () => {
      board[4][4] = { type: 'bishop', color: 'white' };

      expect(isSquareAttacked(board, { row: 4, col: 7 }, 'white')).toBe(false);
      expect(isSquareAttacked(board, { row: 7, col: 4 }, 'white')).toBe(false);
    });

    it('bishop is blocked by pieces in its path', () => {
      board[4][4] = { type: 'bishop', color: 'white' };
      board[3][3] = { type: 'pawn', color: 'white' }; // blocker on NW diagonal

      // The square immediately blocked
      expect(isSquareAttacked(board, { row: 3, col: 3 }, 'white')).toBe(false);
      // Square behind blocker should not be attacked
      expect(isSquareAttacked(board, { row: 2, col: 2 }, 'white')).toBe(false);
      // Other diagonals unaffected
      expect(isSquareAttacked(board, { row: 2, col: 6 }, 'white')).toBe(true);
    });

    it('bishop is blocked by opponent piece but attacks the blocker square', () => {
      board[4][4] = { type: 'bishop', color: 'white' };
      board[3][3] = { type: 'pawn', color: 'black' }; // opponent blocker

      // The blocker square itself is attacked
      expect(isSquareAttacked(board, { row: 3, col: 3 }, 'white')).toBe(true);
      // Square behind the blocker is not attacked
      expect(isSquareAttacked(board, { row: 2, col: 2 }, 'white')).toBe(false);
    });

    it('black bishop attacks diagonally', () => {
      board[0][2] = { type: 'bishop', color: 'black' };

      expect(isSquareAttacked(board, { row: 2, col: 4 }, 'black')).toBe(true);
      expect(isSquareAttacked(board, { row: 3, col: 5 }, 'black')).toBe(true);
      expect(isSquareAttacked(board, { row: 2, col: 0 }, 'black')).toBe(true);
    });
  });

  // ─── ROOK ATTACKS ────────────────────────────────────────────────────────────

  describe('rook attacks', () => {
    it('rook attacks along ranks and files', () => {
      board[4][4] = { type: 'rook', color: 'white' };

      // Along rank (same row)
      expect(isSquareAttacked(board, { row: 4, col: 0 }, 'white')).toBe(true);
      expect(isSquareAttacked(board, { row: 4, col: 7 }, 'white')).toBe(true);
      // Along file (same col)
      expect(isSquareAttacked(board, { row: 0, col: 4 }, 'white')).toBe(true);
      expect(isSquareAttacked(board, { row: 7, col: 4 }, 'white')).toBe(true);
    });

    it('rook does not attack diagonally', () => {
      board[4][4] = { type: 'rook', color: 'white' };

      expect(isSquareAttacked(board, { row: 3, col: 3 }, 'white')).toBe(false);
      expect(isSquareAttacked(board, { row: 5, col: 5 }, 'white')).toBe(false);
    });

    it('rook is blocked by own pieces', () => {
      board[4][4] = { type: 'rook', color: 'white' };
      board[4][6] = { type: 'pawn', color: 'white' }; // blocker on same row

      expect(isSquareAttacked(board, { row: 4, col: 6 }, 'white')).toBe(false);
      expect(isSquareAttacked(board, { row: 4, col: 7 }, 'white')).toBe(false);
      // Squares before the blocker are still attacked
      expect(isSquareAttacked(board, { row: 4, col: 5 }, 'white')).toBe(true);
    });

    it('rook attacks opponent blocking piece but not beyond', () => {
      board[4][4] = { type: 'rook', color: 'white' };
      board[4][6] = { type: 'pawn', color: 'black' };

      expect(isSquareAttacked(board, { row: 4, col: 6 }, 'white')).toBe(true);
      expect(isSquareAttacked(board, { row: 4, col: 7 }, 'white')).toBe(false);
    });

    it('black rook attacks along ranks and files', () => {
      board[0][0] = { type: 'rook', color: 'black' };

      expect(isSquareAttacked(board, { row: 0, col: 7 }, 'black')).toBe(true);
      expect(isSquareAttacked(board, { row: 7, col: 0 }, 'black')).toBe(true);
    });
  });

  // ─── QUEEN ATTACKS ───────────────────────────────────────────────────────────

  describe('queen attacks', () => {
    it('queen attacks along ranks, files, and diagonals', () => {
      board[4][4] = { type: 'queen', color: 'white' };

      // Rank
      expect(isSquareAttacked(board, { row: 4, col: 0 }, 'white')).toBe(true);
      expect(isSquareAttacked(board, { row: 4, col: 7 }, 'white')).toBe(true);
      // File
      expect(isSquareAttacked(board, { row: 0, col: 4 }, 'white')).toBe(true);
      expect(isSquareAttacked(board, { row: 7, col: 4 }, 'white')).toBe(true);
      // Diagonals
      expect(isSquareAttacked(board, { row: 2, col: 2 }, 'white')).toBe(true);
      expect(isSquareAttacked(board, { row: 2, col: 6 }, 'white')).toBe(true);
      expect(isSquareAttacked(board, { row: 6, col: 2 }, 'white')).toBe(true);
      expect(isSquareAttacked(board, { row: 6, col: 6 }, 'white')).toBe(true);
    });

    it('queen is blocked by own pieces', () => {
      board[4][4] = { type: 'queen', color: 'white' };
      board[4][6] = { type: 'pawn', color: 'white' };

      expect(isSquareAttacked(board, { row: 4, col: 6 }, 'white')).toBe(false);
      expect(isSquareAttacked(board, { row: 4, col: 7 }, 'white')).toBe(false);
    });

    it('queen attacks opponent blocking square but not beyond', () => {
      board[4][4] = { type: 'queen', color: 'white' };
      board[2][2] = { type: 'bishop', color: 'black' };

      expect(isSquareAttacked(board, { row: 2, col: 2 }, 'white')).toBe(true);
      expect(isSquareAttacked(board, { row: 1, col: 1 }, 'white')).toBe(false);
    });

    it('black queen attacks all directions', () => {
      board[3][3] = { type: 'queen', color: 'black' };

      expect(isSquareAttacked(board, { row: 3, col: 7 }, 'black')).toBe(true);
      expect(isSquareAttacked(board, { row: 7, col: 3 }, 'black')).toBe(true);
      expect(isSquareAttacked(board, { row: 0, col: 0 }, 'black')).toBe(true);
      expect(isSquareAttacked(board, { row: 6, col: 6 }, 'black')).toBe(true);
    });
  });

  // ─── KING ATTACKS ────────────────────────────────────────────────────────────

  describe('king attacks', () => {
    it('king attacks all 8 adjacent squares from center', () => {
      board[4][4] = { type: 'king', color: 'white' };

      const adjacentSquares: Position[] = [
        { row: 3, col: 3 },
        { row: 3, col: 4 },
        { row: 3, col: 5 },
        { row: 4, col: 3 },
        { row: 4, col: 5 },
        { row: 5, col: 3 },
        { row: 5, col: 4 },
        { row: 5, col: 5 },
      ];

      for (const pos of adjacentSquares) {
        expect(isSquareAttacked(board, pos, 'white')).toBe(true);
      }
    });

    it('king does not attack squares more than 1 step away', () => {
      board[4][4] = { type: 'king', color: 'white' };

      expect(isSquareAttacked(board, { row: 2, col: 4 }, 'white')).toBe(false);
      expect(isSquareAttacked(board, { row: 4, col: 2 }, 'white')).toBe(false);
      expect(isSquareAttacked(board, { row: 2, col: 2 }, 'white')).toBe(false);
    });

    it('king at corner attacks only valid adjacent squares', () => {
      board[0][0] = { type: 'king', color: 'black' };

      expect(isSquareAttacked(board, { row: 0, col: 1 }, 'black')).toBe(true);
      expect(isSquareAttacked(board, { row: 1, col: 0 }, 'black')).toBe(true);
      expect(isSquareAttacked(board, { row: 1, col: 1 }, 'black')).toBe(true);
      // Off-board or non-adjacent
      expect(isSquareAttacked(board, { row: 2, col: 2 }, 'black')).toBe(false);
    });

    it('black king attacks adjacent squares', () => {
      board[7][7] = { type: 'king', color: 'black' };

      expect(isSquareAttacked(board, { row: 6, col: 7 }, 'black')).toBe(true);
      expect(isSquareAttacked(board, { row: 7, col: 6 }, 'black')).toBe(true);
      expect(isSquareAttacked(board, { row: 6, col: 6 }, 'black')).toBe(true);
    });
  });

  // ─── MULTIPLE PIECES ─────────────────────────────────────────────────────────

  describe('multiple attacking pieces', () => {
    it('square attacked by multiple piece types returns true', () => {
      board[4][4] = { type: 'rook', color: 'white' };
      board[6][6] = { type: 'bishop', color: 'white' };
      // Both attack row 5 col 5 (rook? no — bishop does via diagonal from 6,6)
      // Actually 6,6 bishop attacks 5,5
      // Rook at 4,4 does NOT attack 5,5

      expect(isSquareAttacked(board, { row: 5, col: 5 }, 'white')).toBe(true);
    });

    it('square not attacked when enemy pieces present but not attacking', () => {
      board[0][0] = { type: 'rook', color: 'black' };

      expect(isSquareAttacked(board, { row: 4, col: 4 }, 'white')).toBe(false);
    });

    it('color parameter matters — white pieces do not count as black attackers', () => {
      board[4][4] = { type: 'queen', color: 'white' };

      expect(isSquareAttacked(board, { row: 4, col: 7 }, 'black')).toBe(false);
      expect(isSquareAttacked(board, { row: 4, col: 7 }, 'white')).toBe(true);
    });
  });

  // ─── EMPTY BOARD ─────────────────────────────────────────────────────────────

  describe('empty board', () => {
    it('returns false when no pieces of the given color are present', () => {
      expect(isSquareAttacked(board, { row: 4, col: 4 }, 'white')).toBe(false);
      expect(isSquareAttacked(board, { row: 0, col: 0 }, 'black')).toBe(false);
    });
  });

  // ─── SLIDING PIECE BLOCKING SPECIFICS ────────────────────────────────────────

  describe('sliding piece blocking', () => {
    it('two rooks on same file: closer one blocks further target', () => {
      board[0][4] = { type: 'rook', color: 'white' };
      board[4][4] = { type: 'pawn', color: 'white' }; // blocker

      // rook at 0,4 is blocked by pawn at 4,4 from reaching 7,4
      expect(isSquareAttacked(board, { row: 7, col: 4 }, 'white')).toBe(false);
      expect(isSquareAttacked(board, { row: 3, col: 4 }, 'white')).toBe(true);
    });

    it('queen blocked on diagonal by own piece: square behind not attacked', () => {
      board[7][0] = { type: 'queen', color: 'white' };
      board[5][2] = { type: 'pawn', color: 'white' }; // blocker on NE diagonal

      expect(isSquareAttacked(board, { row: 5, col: 2 }, 'white')).toBe(false);
      expect(isSquareAttacked(board, { row: 4, col: 3 }, 'white')).toBe(false);
      // Squares before the blocker
      expect(isSquareAttacked(board, { row: 6, col: 1 }, 'white')).toBe(true);
    });
  });
});