// bloom-deps:
import {
  Color,
  PieceType,
  GameState,
  GameStatus,
  Move,
  Position,
} from './types';
import { createInitialGameState } from './boardSetup';
import { applyMove } from './moveApplication';
import { getLegalMoves, getAllLegalMoves, evaluateGameStatus } from './checkDetection';

export { Color, PieceType, GameStatus } from './types';
export type { GameState, Move, Position } from './types';
export { createInitialGameState, applyMove, getLegalMoves, getAllLegalMoves, evaluateGameStatus };
export { createInitialBoard } from './boardSetup';
export { isKingInCheck } from './checkDetection';

export class GameController {
  private state: GameState;
  private selectedPosition: Position | null;
  private highlightedMoves: Move[];

  constructor() {
    this.state = createInitialGameState();
    this.selectedPosition = null;
    this.highlightedMoves = [];
  }

  selectSquare(row: number, col: number): void {
    if (typeof row !== 'number' || typeof col !== 'number') {
      throw new TypeError('row and col must be numbers');
    }
    if (row < 0 || row > 7 || col < 0 || col > 7) {
      throw new Error('row and col must be between 0 and 7');
    }

    const { state } = this;

    // If the game is over, no interaction is possible
    if (
      state.status === GameStatus.Checkmate ||
      state.status === GameStatus.Stalemate
    ) {
      return;
    }

    const piece = state.board[row][col];

    // If a piece is already selected, try to apply a move
    if (this.selectedPosition !== null) {
      const { selectedPosition } = this;
      const isHighlighted = this.highlightedMoves.some(
        (m) => m.to.row === row && m.to.col === col
      );

      if (isHighlighted) {
        // Find the matching move from highlightedMoves
        const matchingMove = this.highlightedMoves.find(
          (m) => m.to.row === row && m.to.col === col
        );

        if (matchingMove !== undefined) {
          try {
            const newState = applyMove(state, matchingMove);
            const evaluatedStatus = evaluateGameStatus(newState);
            this.state = { ...newState, status: evaluatedStatus };
            this.selectedPosition = null;
            this.highlightedMoves = [];
          } catch (err) {
            // Log and rethrow so callers are aware of the failure
            console.error('Failed to apply move:', err);
            this.selectedPosition = null;
            this.highlightedMoves = [];
            throw err;
          }
        }
        return;
      }

      // Clicked on own piece — re-select if same color
      if (
        piece !== null &&
        typeof piece === 'object' &&
        typeof piece.color === 'string' &&
        piece.color === state.turn
      ) {
        // Re-select the new piece
        this.selectedPosition = { row, col };
        try {
          this.highlightedMoves = getLegalMoves(state, { row, col });
        } catch (err) {
          console.error('Failed to get legal moves:', err);
          this.selectedPosition = null;
          this.highlightedMoves = [];
          throw err;
        }
        return;
      }

      // Deselect
      this.selectedPosition = null;
      this.highlightedMoves = [];
      return;
    }

    // No piece currently selected
    if (
      piece === null ||
      typeof piece !== 'object' ||
      typeof piece.color !== 'string' ||
      piece.color !== state.turn
    ) {
      // Clicked on empty square or opponent piece without prior selection
      this.selectedPosition = null;
      this.highlightedMoves = [];
      return;
    }

    // Select the piece and compute legal moves
    this.selectedPosition = { row, col };
    try {
      this.highlightedMoves = getLegalMoves(state, { row, col });
    } catch (err) {
      console.error('Failed to get legal moves:', err);
      this.selectedPosition = null;
      this.highlightedMoves = [];
      throw err;
    }
  }

  getState(): GameState {
    return this.state;
  }

  getHighlightedMoves(): Move[] {
    return this.highlightedMoves;
  }

  resetGame(): void {
    this.state = createInitialGameState();
    this.selectedPosition = null;
    this.highlightedMoves = [];
  }
}