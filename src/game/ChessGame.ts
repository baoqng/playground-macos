// bloom-deps:
import { BoardState, Position, Move, Color } from '../types';
import { createInitialBoard } from '../board/createInitialBoard';
import { getLegalMoves } from '../moves/legalMoves';
import { getAllLegalMoves } from '../moves/allLegalMoves';
import { applyMove } from '../board/applyMove';
import { isInCheck } from '../detection/isInCheck';
import { isCheckmate } from '../detection/isCheckmate';
import { isStalemate } from '../detection/isStalemate';

export type GameStatus = 'checkmate' | 'stalemate' | 'check' | 'playing';

export class ChessGame {
  private state: BoardState;
  private selectedPosition: Position | null;

  constructor() {
    try {
      this.state = createInitialBoard();
      this.selectedPosition = null;
    } catch (err) {
      throw new Error(`ChessGame initialization failed: ${err instanceof Error ? err.message : String(err)}`);
    }
  }

  selectSquare(row: number, col: number): void {
    try {
      const board = this.state.board;
      const activeColor = this.state.activeColor;
      const piece = board[row] != null ? board[row][col] : null;

      if (this.selectedPosition === null) {
        // No piece currently selected
        if (piece != null && piece.color === activeColor) {
          this.selectedPosition = { row, col };
        }
        return;
      }

      // A piece is already selected
      const selected = this.selectedPosition;

      // Check if the clicked square is a legal move destination
      let legalMoves: Move[];
      try {
        legalMoves = getLegalMoves(this.state, selected);
      } catch (err) {
        throw new Error(`Failed to get legal moves: ${err instanceof Error ? err.message : String(err)}`);
      }

      const matchingMove = legalMoves.find(
        (m) => m.to.row === row && m.to.col === col
      );

      if (matchingMove != null) {
        // Execute the move
        try {
          this.state = applyMove(this.state, matchingMove);
          this.selectedPosition = null;
        } catch (err) {
          throw new Error(`Failed to apply move: ${err instanceof Error ? err.message : String(err)}`);
        }
        return;
      }

      // Not a legal move destination — check if selecting another friendly piece
      if (piece != null && piece.color === activeColor) {
        this.selectedPosition = { row, col };
        return;
      }

      // Clicked on empty square or enemy piece that is not a legal move — deselect
      this.selectedPosition = null;
    } catch (err) {
      if (err instanceof Error && err.message.startsWith('ChessGame')) {
        throw err;
      }
      if (err instanceof Error && (
        err.message.startsWith('Failed to get legal') ||
        err.message.startsWith('Failed to apply')
      )) {
        throw err;
      }
      throw new Error(`selectSquare(${row}, ${col}) failed: ${err instanceof Error ? err.message : String(err)}`);
    }
  }

  getBoard(): (import('../types').Piece | null)[][] {
    try {
      return this.state.board;
    } catch (err) {
      throw new Error(`getBoard failed: ${err instanceof Error ? err.message : String(err)}`);
    }
  }

  getState(): BoardState {
    try {
      return this.state;
    } catch (err) {
      throw new Error(`getState failed: ${err instanceof Error ? err.message : String(err)}`);
    }
  }

  getLegalMovesForSelected(): Move[] {
    try {
      if (this.selectedPosition === null) {
        return [];
      }
      try {
        const moves = getLegalMoves(this.state, this.selectedPosition);
        return moves;
      } catch (err) {
        throw new Error(`getLegalMoves failed: ${err instanceof Error ? err.message : String(err)}`);
      }
    } catch (err) {
      throw new Error(`getLegalMovesForSelected failed: ${err instanceof Error ? err.message : String(err)}`);
    }
  }

  getStatus(): GameStatus {
    try {
      let checkmateResult: boolean;
      try {
        checkmateResult = isCheckmate(this.state);
      } catch (err) {
        throw new Error(`isCheckmate failed: ${err instanceof Error ? err.message : String(err)}`);
      }

      if (checkmateResult) {
        return 'checkmate';
      }

      let stalemateResult: boolean;
      try {
        stalemateResult = isStalemate(this.state);
      } catch (err) {
        throw new Error(`isStalemate failed: ${err instanceof Error ? err.message : String(err)}`);
      }

      if (stalemateResult) {
        return 'stalemate';
      }

      let checkResult: boolean;
      try {
        checkResult = isInCheck(this.state.board, this.state.activeColor);
      } catch (err) {
        throw new Error(`isInCheck failed: ${err instanceof Error ? err.message : String(err)}`);
      }

      if (checkResult) {
        return 'check';
      }

      return 'playing';
    } catch (err) {
      throw new Error(`getStatus failed: ${err instanceof Error ? err.message : String(err)}`);
    }
  }

  getSelectedPosition(): Position | null {
    try {
      return this.selectedPosition;
    } catch (err) {
      throw new Error(`getSelectedPosition failed: ${err instanceof Error ? err.message : String(err)}`);
    }
  }
}