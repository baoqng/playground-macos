// bloom-deps:
import { GameState } from './types';
import { getLegalMoves } from './moves/getLegalMoves';
import { makeMove } from './makeMove';

export function handleSquareClick(row: number, col: number, state: GameState): GameState {
  // Step 1: If game is not active, return state unchanged
  if (state.status !== 'active') {
    return state;
  }

  const clickedPiece = state.board[row][col];

  // Step 2: No piece currently selected
  if (state.selectedPosition === null) {
    // 2a: If clicked square is empty or has an enemy piece, return unchanged
    if (clickedPiece === null || clickedPiece.color !== state.activeColor) {
      return state;
    }

    // 2b: Compute legal moves for the clicked piece
    const legal = getLegalMoves(
      state.board,
      { row, col },
      state.enPassantTarget,
      state.castlingRights
    );

    // 2c: Return new state with selection
    return {
      ...state,
      castlingRights: { ...state.castlingRights },
      board: state.board.map(r => [...r]),
      selectedPosition: { row, col },
      legalMovesForSelected: legal,
    };
  }

  // Step 3: A piece is already selected
  // 3a: Check if clicked square matches any legal move destination
  const matchingMove = state.legalMovesForSelected.find(
    (m) => m.to.row === row && m.to.col === col
  );

  if (matchingMove !== undefined) {
    // Execute the move
    return makeMove(state, matchingMove);
  }

  // 3b: Clicked on own piece — re-select
  if (clickedPiece !== null && clickedPiece.color === state.activeColor) {
    const legal = getLegalMoves(
      state.board,
      { row, col },
      state.enPassantTarget,
      state.castlingRights
    );

    return {
      ...state,
      castlingRights: { ...state.castlingRights },
      board: state.board.map(r => [...r]),
      selectedPosition: { row, col },
      legalMovesForSelected: legal,
    };
  }

  // 3c: Clicked empty square or enemy square not in legal moves — deselect
  return {
    ...state,
    castlingRights: { ...state.castlingRights },
    board: state.board.map(r => [...r]),
    selectedPosition: null,
    legalMovesForSelected: [],
  };
}