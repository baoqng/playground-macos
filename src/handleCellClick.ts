// bloom-deps:
import { GameState, Move } from './types';
import { getLegalMoves } from './getLegalMoves';
import { handleMove } from './handleMove';

export function handleCellClick(state: GameState, row: number, col: number): GameState {
  if (state.gameOver) {
    return state;
  }

  if (state.selectedPosition !== null) {
    // Check if the clicked cell is in legalMovesForSelected
    const isLegalTarget = state.legalMovesForSelected.some(
      (pos) => pos.row === row && pos.col === col
    );

    if (isLegalTarget) {
      const move: Move = {
        from: state.selectedPosition,
        to: { row, col },
        captured: state.board[row][col] ?? null,
      };
      return handleMove(state, move);
    }

    // Check if clicked own piece (re-select)
    const clickedPiece = state.board[row][col];
    if (clickedPiece !== null && clickedPiece.color === state.activeColor) {
      const legalMoves = getLegalMoves(state.board, { row, col });
      return {
        ...state,
        selectedPosition: { row, col },
        legalMovesForSelected: legalMoves.map((m) => m.to),
      };
    }

    // Deselect
    return {
      ...state,
      selectedPosition: null,
      legalMovesForSelected: [],
    };
  }

  // No piece currently selected
  const clickedPiece = state.board[row][col];
  if (clickedPiece !== null && clickedPiece.color === state.activeColor) {
    const legalMoves = getLegalMoves(state.board, { row, col });
    return {
      ...state,
      selectedPosition: { row, col },
      legalMovesForSelected: legalMoves.map((m) => m.to),
    };
  }

  return state;
}