// bloom-deps:
import { GameState, Position } from '../types';
import { getLegalMoves } from '../moves/legalMoves';
import { applyMove } from '../board/applyMove';
import { checkGameStatus } from './checkGameStatus';

export function handleSquareClick(state: GameState, pos: Position): GameState {
  // Early exit if game is over
  if (state.isCheckmate || state.isStalemate) {
    return state;
  }

  const { board, activeColor, selectedPosition, legalMovesForSelected } = state;

  // Case 1: No piece is currently selected
  if (selectedPosition === null) {
    const piece = board[pos.row][pos.col];

    // If clicked square is empty, return state unchanged
    if (piece === null) {
      return state;
    }

    // If clicked piece is not the active color, return state unchanged
    if (piece.color !== activeColor) {
      return state;
    }

    // Select this piece and compute legal moves
    const legalMoves = getLegalMoves(board, pos);
    const legalPositions: Position[] = legalMoves.map(move => move.to);

    return {
      ...state,
      selectedPosition: pos,
      legalMovesForSelected: legalPositions,
    };
  }

  // Case 2: A piece IS currently selected

  // Step 2a: Same-square deselect
  if (pos.row === selectedPosition.row && pos.col === selectedPosition.col) {
    return {
      ...state,
      selectedPosition: null,
      legalMovesForSelected: [],
    };
  }

  // Step 2b: Legal move execution
  const isLegalMove = legalMovesForSelected.some(
    e => e.row === pos.row && e.col === pos.col
  );

  if (isLegalMove) {
    const newBoard = applyMove(board, { from: selectedPosition, to: pos });
    const nextColor = activeColor === 'red' ? 'black' : 'red';
    const status = checkGameStatus(newBoard, nextColor);

    return {
      board: newBoard,
      activeColor: nextColor,
      isCheck: status.isCheck,
      isCheckmate: status.isCheckmate,
      isStalemate: status.isStalemate,
      selectedPosition: null,
      legalMovesForSelected: [],
    };
  }

  // Step 2c: Switch selection to a different friendly piece
  const targetPiece = board[pos.row][pos.col];
  if (targetPiece !== null && targetPiece.color === activeColor) {
    const newLegalMoves = getLegalMoves(board, pos);
    const newLegalPositions: Position[] = newLegalMoves.map(move => move.to);

    return {
      ...state,
      selectedPosition: pos,
      legalMovesForSelected: newLegalPositions,
    };
  }

  // Step 2d: Deselect
  return {
    ...state,
    selectedPosition: null,
    legalMovesForSelected: [],
  };
}