// bloom-deps:
import { GameState, Position, Move } from '../types';
import { getLegalMoves } from '../moves/getLegalMoves';
import { makeMove } from '../state/makeMove';

export function handleSquareClick(
  state: GameState,
  selectedPos: Position | null,
  currentLegalMoves: Move[],
  clickedPos: Position
): { newState: GameState; selectedPos: Position | null; legalMoves: Move[] } {
  // Postcondition: if game is over, return unchanged
  if (state.gameOver) {
    return { newState: state, selectedPos: null, legalMoves: [] };
  }

  const clickedPiece = state.board[clickedPos.row][clickedPos.col];

  // Case: a piece is already selected
  if (selectedPos !== null) {
    // Check if clicked position is a legal move target
    const matchingMove = currentLegalMoves.find(
      (move) => move.to.row === clickedPos.row && move.to.col === clickedPos.col
    );

    if (matchingMove) {
      // Execute the move
      const newState = makeMove(state, matchingMove);
      if (newState === null) {
        // If makeMove fails, deselect
        return { newState: state, selectedPos: null, legalMoves: [] };
      }
      return { newState, selectedPos: null, legalMoves: [] };
    }

    // Check if clicked on the same square (deselect)
    if (clickedPos.row === selectedPos.row && clickedPos.col === selectedPos.col) {
      return { newState: state, selectedPos: null, legalMoves: [] };
    }

    // Check if clicked on another friendly piece (switch selection)
    if (clickedPiece && clickedPiece.color === state.currentTurn) {
      const newLegalMoves = getLegalMoves(state.board, clickedPos, state);
      return { newState: state, selectedPos: clickedPos, legalMoves: newLegalMoves };
    }

    // Otherwise deselect
    return { newState: state, selectedPos: null, legalMoves: [] };
  }

  // Case: no piece selected
  if (clickedPiece && clickedPiece.color === state.currentTurn) {
    const newLegalMoves = getLegalMoves(state.board, clickedPos, state);
    return { newState: state, selectedPos: clickedPos, legalMoves: newLegalMoves };
  }

  // No selection, clicked empty or opponent piece — do nothing
  return { newState: state, selectedPos: null, legalMoves: [] };
}