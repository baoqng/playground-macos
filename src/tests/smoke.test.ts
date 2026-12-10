// bloom-deps: vitest@^1

import { describe, it, expect } from 'vitest';
import { createInitialState } from '../createInitialState';
import { makeMove } from '../makeMove';
import { handleSquareClick } from '../handleSquareClick';
import { getAllLegalMoves } from '../moves/getAllLegalMoves';
import { detectGameStatus } from '../detection/detectGameStatus';
import { isInCheck } from '../detection/isInCheck';

describe('Chess App Smoke Tests', () => {
  describe('Flow 1: Initialisation - board starts with correct state', () => {
    it('creates initial state with 8x8 board, 32 pieces, white to move, status active', () => {
      const state = createInitialState();

      expect(state).toBeTruthy();
      expect(state.board).toBeTruthy();
      expect(state.board.length).toBe(8);
      state.board.forEach(row => {
        expect(row.length).toBe(8);
      });

      let pieceCount = 0;
      for (let r = 0; r < 8; r++) {
        for (let c = 0; c < 8; c++) {
          if (state.board[r][c] !== null) pieceCount++;
        }
      }
      expect(pieceCount).toBe(32);

      expect(state.activeColor).toBe('white');
      expect(state.status).toBe('active');
      expect(state.enPassantTarget).toBeNull();
      expect(state.castlingRights.whiteKingside).toBe(true);
      expect(state.castlingRights.whiteQueenside).toBe(true);
      expect(state.castlingRights.blackKingside).toBe(true);
      expect(state.castlingRights.blackQueenside).toBe(true);
    });

    it('places black pieces on rows 0-1 and white pieces on rows 6-7', () => {
      const state = createInitialState();

      // Black back rank
      expect(state.board[0][0]).toMatchObject({ color: 'black', type: 'rook' });
      expect(state.board[0][4]).toMatchObject({ color: 'black', type: 'king' });
      // Black pawns
      for (let c = 0; c < 8; c++) {
        expect(state.board[1][c]).toMatchObject({ color: 'black', type: 'pawn' });
      }
      // White pawns
      for (let c = 0; c < 8; c++) {
        expect(state.board[6][c]).toMatchObject({ color: 'white', type: 'pawn' });
      }
      // White back rank
      expect(state.board[7][0]).toMatchObject({ color: 'white', type: 'rook' });
      expect(state.board[7][4]).toMatchObject({ color: 'white', type: 'king' });

      // Middle rows empty
      for (let r = 2; r < 6; r++) {
        for (let c = 0; c < 8; c++) {
          expect(state.board[r][c]).toBeNull();
        }
      }
    });
  });

  describe('Flow 2: Primary action - white pawn moves, turn switches to black', () => {
    it('makeMove advances game state: pawn moves, activeColor switches to black', () => {
      const state = createInitialState();

      // Move white pawn from row 6, col 4 two squares forward
      const move = { from: { row: 6, col: 4 }, to: { row: 4, col: 4 } };
      const newState = makeMove(state, move);

      expect(newState).toBeTruthy();
      expect(newState.activeColor).toBe('black');
      expect(newState.board[4][4]).toMatchObject({ color: 'white', type: 'pawn' });
      expect(newState.board[6][4]).toBeNull();
      // En passant target should be set after a two-square pawn advance
      expect(newState.enPassantTarget).toMatchObject({ row: 5, col: 4 });
    });

    it('after white moves, black can respond with their own pawn move', () => {
      const state = createInitialState();
      const stateAfterWhite = makeMove(state, { from: { row: 6, col: 4 }, to: { row: 4, col: 4 } });

      expect(stateAfterWhite.activeColor).toBe('black');

      const stateAfterBlack = makeMove(stateAfterWhite, { from: { row: 1, col: 4 }, to: { row: 3, col: 4 } });

      expect(stateAfterBlack).toBeTruthy();
      expect(stateAfterBlack.activeColor).toBe('white');
      expect(stateAfterBlack.board[3][4]).toMatchObject({ color: 'black', type: 'pawn' });
      expect(stateAfterBlack.board[1][4]).toBeNull();
    });
  });

  describe('Flow 3: Legal move generation - white has legal moves at game start', () => {
    it('getAllLegalMoves returns non-empty list for white at start', () => {
      const state = createInitialState();
      const moves = getAllLegalMoves(
        state.board,
        'white',
        state.enPassantTarget,
        state.castlingRights
      );

      expect(moves).toBeTruthy();
      expect(Array.isArray(moves)).toBe(true);
      // White has 20 legal moves at start (16 pawn + 4 knight)
      expect(moves.length).toBeGreaterThan(0);
      expect(moves.length).toBe(20);
    });

    it('every move in getAllLegalMoves has valid from/to positions', () => {
      const state = createInitialState();
      const moves = getAllLegalMoves(
        state.board,
        'white',
        state.enPassantTarget,
        state.castlingRights
      );

      moves.forEach(move => {
        expect(move.from).toBeDefined();
        expect(move.to).toBeDefined();
        expect(move.from.row).toBeGreaterThanOrEqual(0);
        expect(move.from.row).toBeLessThanOrEqual(7);
        expect(move.from.col).toBeGreaterThanOrEqual(0);
        expect(move.from.col).toBeLessThanOrEqual(7);
        expect(move.to.row).toBeGreaterThanOrEqual(0);
        expect(move.to.row).toBeLessThanOrEqual(7);
        expect(move.to.col).toBeGreaterThanOrEqual(0);
        expect(move.to.col).toBeLessThanOrEqual(7);
      });
    });
  });

  describe('Flow 4: Game status detection - no check at start, detect status correctly', () => {
    it('detectGameStatus returns active at start', () => {
      const state = createInitialState();
      const status = detectGameStatus(
        state.board,
        state.activeColor,
        state.enPassantTarget,
        state.castlingRights
      );

      expect(status).toBe('active');
    });

    it('isInCheck returns false for both sides at game start', () => {
      const state = createInitialState();

      expect(isInCheck(state.board, 'white')).toBe(false);
      expect(isInCheck(state.board, 'black')).toBe(false);
    });
  });

  describe('Flow 5: handleSquareClick - select a piece then move it', () => {
    it('clicking a white piece selects it and populates legalMovesForSelected', () => {
      const state = createInitialState();

      // Click on white pawn at row 6, col 4
      const stateAfterSelect = handleSquareClick(6, 4, state);

      expect(stateAfterSelect).toBeTruthy();
      expect(stateAfterSelect.selectedPosition).toMatchObject({ row: 6, col: 4 });
      expect(Array.isArray(stateAfterSelect.legalMovesForSelected)).toBe(true);
      expect(stateAfterSelect.legalMovesForSelected.length).toBeGreaterThan(0);
      // Pawn at e2 can move to e3 or e4
      expect(stateAfterSelect.legalMovesForSelected.length).toBe(2);
    });

    it('clicking a destination square after selecting a piece executes the move', () => {
      const state = createInitialState();

      // Select white pawn at row 6, col 4
      const stateAfterSelect = handleSquareClick(6, 4, state);
      expect(stateAfterSelect.selectedPosition).toMatchObject({ row: 6, col: 4 });

      // Click on destination row 4, col 4 (two squares forward)
      const stateAfterMove = handleSquareClick(4, 4, stateAfterSelect);

      expect(stateAfterMove).toBeTruthy();
      expect(stateAfterMove.selectedPosition).toBeNull();
      expect(stateAfterMove.activeColor).toBe('black');
      expect(stateAfterMove.board[4][4]).toMatchObject({ color: 'white', type: 'pawn' });
      expect(stateAfterMove.board[6][4]).toBeNull();
    });

    it('clicking an empty square when nothing selected does not change active color', () => {
      const state = createInitialState();

      // Click on an empty square in the middle
      const newState = handleSquareClick(4, 4, state);

      expect(newState).toBeTruthy();
      expect(newState.activeColor).toBe('white');
      expect(newState.selectedPosition).toBeNull();
    });

    it('clicking opponent piece when nothing selected does not select it', () => {
      const state = createInitialState();

      // Click on black pawn at row 1, col 0 (white's turn)
      const newState = handleSquareClick(1, 0, state);

      expect(newState).toBeTruthy();
      expect(newState.activeColor).toBe('white');
      // Should not select opponent's piece
      expect(newState.selectedPosition).toBeNull();
    });
  });
});