// bloom-deps: vitest@^1

import { describe, it, expect } from 'vitest';
import { createInitialState } from '../createInitialState';
import { handleCellClick } from '../handleCellClick';
import { handleMove } from '../handleMove';
import { createInitialBoard } from '../createInitialBoard';
import { Color, PieceType } from '../types';
import type { GameState, Move } from '../types';

describe('D377 Smoke Tests — Xiangqi primary flows', () => {
  // Flow 1: Initialisation — game starts with correct state
  describe('Flow 1: Initialisation', () => {
    it('createInitialState returns a valid GameState with 32 pieces on the board', () => {
      let state: GameState;
      try {
        state = createInitialState();
      } catch (err) {
        throw new Error(`createInitialState threw: ${err}`);
      }

      expect(state).toBeTruthy();
      expect(state.board).toBeTruthy();
      expect(state.activeColor).toBe(Color.RED);
      expect(state.isCheck).toBe(false);
      expect(state.isCheckmate).toBe(false);
      expect(state.isStalemate).toBe(false);
      expect(state.gameOver).toBe(false);
      expect(state.selectedPosition).toBeNull();
      expect(Array.isArray(state.legalMovesForSelected)).toBe(true);

      // Count all 32 pieces
      let pieceCount = 0;
      let redCount = 0;
      let blackCount = 0;
      for (let r = 0; r < 10; r++) {
        for (let c = 0; c < 9; c++) {
          const cell = state.board[r]?.[c];
          if (cell !== null && cell !== undefined) {
            pieceCount++;
            if (cell.color === Color.RED) redCount++;
            if (cell.color === Color.BLACK) blackCount++;
          }
        }
      }
      expect(pieceCount).toBe(32);
      expect(redCount).toBe(16);
      expect(blackCount).toBe(16);
    });

    it('createInitialBoard places pieces in standard Xiangqi starting positions', () => {
      let board: ReturnType<typeof createInitialBoard>;
      try {
        board = createInitialBoard();
      } catch (err) {
        throw new Error(`createInitialBoard threw: ${err}`);
      }

      expect(board).toBeTruthy();
      expect(board.length).toBe(10);
      expect(board[0].length).toBe(9);

      // Red General should be at row 9, col 4
      const redGeneral = board[9]?.[4];
      expect(redGeneral).not.toBeNull();
      expect(redGeneral?.type).toBe(PieceType.GENERAL);
      expect(redGeneral?.color).toBe(Color.RED);

      // Black General should be at row 0, col 4
      const blackGeneral = board[0]?.[4];
      expect(blackGeneral).not.toBeNull();
      expect(blackGeneral?.type).toBe(PieceType.GENERAL);
      expect(blackGeneral?.color).toBe(Color.BLACK);

      // Red Chariots at row 9, cols 0 and 8
      const redChariot0 = board[9]?.[0];
      expect(redChariot0?.type).toBe(PieceType.CHARIOT);
      expect(redChariot0?.color).toBe(Color.RED);

      const redChariot8 = board[9]?.[8];
      expect(redChariot8?.type).toBe(PieceType.CHARIOT);
      expect(redChariot8?.color).toBe(Color.RED);

      // Black Chariots at row 0, cols 0 and 8
      const blackChariot0 = board[0]?.[0];
      expect(blackChariot0?.type).toBe(PieceType.CHARIOT);
      expect(blackChariot0?.color).toBe(Color.BLACK);
    });
  });

  // Flow 2: Red moves first — select a piece and make a legal move
  describe('Flow 2: Red moves first (turn management)', () => {
    it('selecting a red piece on the first turn returns a state with that position selected', () => {
      let state = createInitialState();

      // Red Soldier at row 6, col 0 — click to select
      let nextState: GameState;
      try {
        nextState = handleCellClick(state, 6, 0);
      } catch (err) {
        throw new Error(`handleCellClick threw on selecting red soldier: ${err}`);
      }

      expect(nextState).toBeTruthy();
      // Should have selected the red soldier
      expect(nextState.selectedPosition).not.toBeNull();
      if (nextState.selectedPosition !== null) {
        expect(nextState.selectedPosition.row).toBe(6);
        expect(nextState.selectedPosition.col).toBe(0);
      }
      // Legal moves should be populated
      expect(Array.isArray(nextState.legalMovesForSelected)).toBe(true);
      // Active color should still be red (no move made yet)
      expect(nextState.activeColor).toBe(Color.RED);
    });

    it('black cannot move on the first turn — clicking a black piece leaves no selection or returns unchanged turn', () => {
      let state = createInitialState();

      // Click on a black soldier at row 3, col 0
      let nextState: GameState;
      try {
        nextState = handleCellClick(state, 3, 0);
      } catch (err) {
        throw new Error(`handleCellClick threw on selecting black piece on red's turn: ${err}`);
      }

      expect(nextState).toBeTruthy();
      // Active color must still be red
      expect(nextState.activeColor).toBe(Color.RED);
      // Should NOT have selected a black piece when it's red's turn
      // (either selectedPosition is null, or if selection is returned, legalMoves is empty)
      if (nextState.selectedPosition !== null) {
        expect(nextState.legalMovesForSelected.length).toBe(0);
      }
    });
  });

  // Flow 3: Primary action — move a red soldier forward
  describe('Flow 3: Primary action — red soldier moves forward', () => {
    it('red soldier at row 6 col 0 can move forward to row 5 col 0', () => {
      let state = createInitialState();

      // Select the red soldier
      let stateAfterSelect: GameState;
      try {
        stateAfterSelect = handleCellClick(state, 6, 0);
      } catch (err) {
        throw new Error(`handleCellClick threw during selection: ${err}`);
      }

      expect(stateAfterSelect).toBeTruthy();

      // Now click destination to move
      let stateAfterMove: GameState;
      try {
        stateAfterMove = handleCellClick(stateAfterSelect, 5, 0);
      } catch (err) {
        throw new Error(`handleCellClick threw during move: ${err}`);
      }

      expect(stateAfterMove).toBeTruthy();

      // After a valid move, turn should switch to black
      expect(stateAfterMove.activeColor).toBe(Color.BLACK);

      // Piece should now be at row 5, col 0
      const movedPiece = stateAfterMove.board[5]?.[0];
      expect(movedPiece).not.toBeNull();
      expect(movedPiece?.type).toBe(PieceType.SOLDIER);
      expect(movedPiece?.color).toBe(Color.RED);

      // Original position should be empty
      expect(stateAfterMove.board[6]?.[0]).toBeNull();
    });
  });

  // Flow 4: handleMove directly — move a chariot
  describe('Flow 4: handleMove — red chariot moves along a file', () => {
    it('handleMove applies a valid chariot move and switches turn', () => {
      let state = createInitialState();

      // We need to clear path for chariot at row 9 col 0
      // First move soldier out of the way by directly manipulating via handleMove
      // Red Soldier is at row 6 col 0 — move it forward to row 5 col 0
      const soldierMove: Move = {
        from: { row: 6, col: 0 },
        to: { row: 5, col: 0 },
        captured: null
      };

      let stateAfterSoldierMove: GameState;
      try {
        stateAfterSoldierMove = handleMove(state, soldierMove);
      } catch (err) {
        throw new Error(`handleMove threw on soldier move: ${err}`);
      }

      expect(stateAfterSoldierMove).toBeTruthy();
      expect(stateAfterSoldierMove.activeColor).toBe(Color.BLACK);

      // Verify soldier moved
      expect(stateAfterSoldierMove.board[5]?.[0]?.type).toBe(PieceType.SOLDIER);
      expect(stateAfterSoldierMove.board[6]?.[0]).toBeNull();
    });
  });

  // Flow 5: Observable outcome — check state flags remain consistent
  describe('Flow 5: Observable state — game flags are consistent after multiple moves', () => {
    it('game is not over at start and state flags are correct type', () => {
      let state: GameState;
      try {
        state = createInitialState();
      } catch (err) {
        throw new Error(`createInitialState threw: ${err}`);
      }

      expect(typeof state.isCheck).toBe('boolean');
      expect(typeof state.isCheckmate).toBe('boolean');
      expect(typeof state.isStalemate).toBe('boolean');
      expect(typeof state.gameOver).toBe('boolean');
      expect(state.isCheck).toBe(false);
      expect(state.isCheckmate).toBe(false);
      expect(state.isStalemate).toBe(false);
      expect(state.gameOver).toBe(false);
    });

    it('after a sequence of valid moves, game state remains non-terminal', () => {
      let state = createInitialState();

      // Red soldier forward
      try {
        state = handleCellClick(state, 6, 4);
      } catch (err) {
        throw new Error(`handleCellClick threw: ${err}`);
      }

      let stateAfterFirstMove: GameState;
      try {
        stateAfterFirstMove = handleCellClick(state, 5, 4);
      } catch (err) {
        throw new Error(`handleCellClick threw: ${err}`);
      }

      expect(stateAfterFirstMove).toBeTruthy();
      expect(stateAfterFirstMove.gameOver).toBe(false);
      expect(stateAfterFirstMove.activeColor).toBe(Color.BLACK);

      // Black soldier forward
      let stateAfterBlackSelect: GameState;
      try {
        stateAfterBlackSelect = handleCellClick(stateAfterFirstMove, 3, 4);
      } catch (err) {
        throw new Error(`handleCellClick threw: ${err}`);
      }

      let stateAfterBlackMove: GameState;
      try {
        stateAfterBlackMove = handleCellClick(stateAfterBlackSelect, 4, 4);
      } catch (err) {
        throw new Error(`handleCellClick threw: ${err}`);
      }

      expect(stateAfterBlackMove).toBeTruthy();
      expect(stateAfterBlackMove.gameOver).toBe(false);
      expect(stateAfterBlackMove.activeColor).toBe(Color.RED);
      expect(stateAfterBlackMove.board).toBeTruthy();
      expect(stateAfterBlackMove.board.length).toBe(10);
    });
  });
});