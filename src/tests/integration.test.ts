import { describe, it, expect } from 'vitest';
import { createInitialGameState } from '../game/createInitialGameState';
import { handleSquareClick } from '../game/handleSquareClick';

describe('App integration — primary flows via createInitialGameState and handleSquareClick', () => {
  it('flow 1 — initialisation: createInitialGameState returns a valid GameState', () => {  // [EXPECTED: unconfirmed]
    const state = createInitialGameState();
    expect(state).toBeDefined();
    expect(state.activeColor).toBe('red');
    expect(state.isCheck).toBe(false);
    expect(state.isCheckmate).toBe(false);
    expect(state.isStalemate).toBe(false);
    expect(state.selectedPosition).toBeNull();
    expect(Array.isArray(state.legalMovesForSelected)).toBe(true);
    expect(state.legalMovesForSelected).toHaveLength(0);
    expect(Array.isArray(state.board)).toBe(true);
    expect(state.board).toHaveLength(10);
    state.board.forEach(row => expect(row).toHaveLength(9));
  });

  it('flow 2 — board has correct initial pieces at standard positions', () => {  // [EXPECTED: unconfirmed]
    const state = createInitialGameState();
    const board = state.board;

    // Red general at [9][4]
    expect(board[9][4]).not.toBeNull();
    expect(board[9][4]!.type).toBe('general');
    expect(board[9][4]!.color).toBe('red');

    // Black general at [0][4]
    expect(board[0][4]).not.toBeNull();
    expect(board[0][4]!.type).toBe('general');
    expect(board[0][4]!.color).toBe('black');

    // Red chariots at corners of back rank
    expect(board[9][0]!.type).toBe('chariot');
    expect(board[9][0]!.color).toBe('red');
    expect(board[9][8]!.type).toBe('chariot');
    expect(board[9][8]!.color).toBe('red');

    // Red cannons at [7][1] and [7][7]
    expect(board[7][1]!.type).toBe('cannon');
    expect(board[7][1]!.color).toBe('red');
    expect(board[7][7]!.type).toBe('cannon');
    expect(board[7][7]!.color).toBe('red');

    // Red soldiers at row 6
    [0, 2, 4, 6, 8].forEach(col => {
      expect(board[6][col]!.type).toBe('soldier');
      expect(board[6][col]!.color).toBe('red');
    });

    // Black cannons at [2][1] and [2][7]
    expect(board[2][1]!.type).toBe('cannon');
    expect(board[2][1]!.color).toBe('black');
    expect(board[2][7]!.type).toBe('cannon');
    expect(board[2][7]!.color).toBe('black');

    // Black soldiers at row 3
    [0, 2, 4, 6, 8].forEach(col => {
      expect(board[3][col]!.type).toBe('soldier');
      expect(board[3][col]!.color).toBe('black');
    });
  });

  it('flow 3 — clicking an empty square with no selection returns same state', () => {  // [EXPECTED: unconfirmed]
    const state = createInitialGameState();
    // Rows 4 and 5 are empty in starting position
    const newState = handleSquareClick(state, { row: 4, col: 4 });
    expect(newState).toBe(state);
  });

  it('flow 4 — clicking a Red piece on Red turn selects it and computes legal moves', () => {  // [EXPECTED: unconfirmed]
    const state = createInitialGameState();
    expect(state.activeColor).toBe('red');

    // Red cannon at [7][1]
    const afterClick = handleSquareClick(state, { row: 7, col: 1 });
    expect(afterClick).not.toBe(state);
    expect(afterClick.selectedPosition).not.toBeNull();
    expect(afterClick.selectedPosition!.row).toBe(7);
    expect(afterClick.selectedPosition!.col).toBe(1);
    expect(Array.isArray(afterClick.legalMovesForSelected)).toBe(true);
    // Board and activeColor unchanged
    expect(afterClick.activeColor).toBe('red');
  });

  it('flow 5 — clicking a Black piece on Red turn returns same state', () => {  // [EXPECTED: unconfirmed]
    const state = createInitialGameState();
    expect(state.activeColor).toBe('red');

    // Black cannon at [2][1] is a Black piece
    const newState = handleSquareClick(state, { row: 2, col: 1 });
    expect(newState).toBe(state);
  });

  it('flow 6 — clicking selected piece again deselects it', () => {  // [EXPECTED: unconfirmed]
    const state = createInitialGameState();
    // Select Red cannon at [7][1]
    const selected = handleSquareClick(state, { row: 7, col: 1 });
    expect(selected.selectedPosition).not.toBeNull();

    // Click the same square again
    const deselected = handleSquareClick(selected, { row: 7, col: 1 });
    expect(deselected).not.toBe(selected);
    expect(deselected.selectedPosition).toBeNull();
    expect(deselected.legalMovesForSelected).toHaveLength(0);
    expect(deselected.activeColor).toBe('red');
  });

  it('flow 7 — making a move switches activeColor from red to black', () => {  // [EXPECTED: unconfirmed]
    const state = createInitialGameState();
    // Select Red soldier at [6][4] — it can move forward to [5][4]
    const afterSelect = handleSquareClick(state, { row: 6, col: 4 });
    expect(afterSelect.selectedPosition).not.toBeNull();
    const legalMoves = afterSelect.legalMovesForSelected;
    expect(legalMoves.length).toBeGreaterThan(0);

    // Find forward move: row 5, col 4
    const forwardMove = legalMoves.find(p => p.row === 5 && p.col === 4);
    expect(forwardMove).toBeDefined();

    // Execute the move
    const afterMove = handleSquareClick(afterSelect, { row: 5, col: 4 });
    expect(afterMove).not.toBe(afterSelect);
    expect(afterMove.activeColor).toBe('black');
    expect(afterMove.selectedPosition).toBeNull();
    expect(afterMove.legalMovesForSelected).toHaveLength(0);

    // Piece moved: [5][4] should now have Red soldier, [6][4] should be empty
    expect(afterMove.board[5][4]).not.toBeNull();
    expect(afterMove.board[5][4]!.type).toBe('soldier');
    expect(afterMove.board[5][4]!.color).toBe('red');
    expect(afterMove.board[6][4]).toBeNull();
  });

  it('flow 8 — after a move, game status fields are booleans', () => {  // [EXPECTED: unconfirmed]
    const state = createInitialGameState();
    const afterSelect = handleSquareClick(state, { row: 6, col: 4 });
    const afterMove = handleSquareClick(afterSelect, { row: 5, col: 4 });

    expect(typeof afterMove.isCheck).toBe('boolean');
    expect(typeof afterMove.isCheckmate).toBe('boolean');
    expect(typeof afterMove.isStalemate).toBe('boolean');
    // Normal opening move should not be check/checkmate/stalemate
    expect(afterMove.isCheckmate).toBe(false);
    expect(afterMove.isStalemate).toBe(false);
  });

  it('flow 9 — clicking opponent piece when a piece is already selected clears selection', () => {  // [EXPECTED: unconfirmed]
    const state = createInitialGameState();
    // Select Red piece
    const afterSelect = handleSquareClick(state, { row: 7, col: 1 });
    expect(afterSelect.selectedPosition).not.toBeNull();

    // Click Black piece at [2][1] — not a legal move target and opponent piece
    const afterClickOpponent = handleSquareClick(afterSelect, { row: 2, col: 1 });
    // Should deselect (opponent piece, not in legal moves)
    expect(afterClickOpponent.selectedPosition).toBeNull();
    expect(afterClickOpponent.legalMovesForSelected).toHaveLength(0);
    expect(afterClickOpponent.activeColor).toBe('red');
  });

  it('flow 10 — isCheckmate and isStalemate guard: state returned unchanged', () => {  // [EXPECTED: unconfirmed]
    const state = createInitialGameState();
    // Artificially create a checkmate state
    const checkmateState = {
      ...state,
      isCheckmate: true,
    };
    const result = handleSquareClick(checkmateState, { row: 5, col: 4 });
    expect(result).toBe(checkmateState);
  });
});