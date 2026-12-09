// bloom-deps:

import { BoardState, Square, Move, Color } from '../types';
import { createInitialBoard } from '../board/createInitialBoard';
import { getLegalMoves } from '../moves/legalMoves';
import { applyMove } from '../board/applyMove';
import { isInCheck } from '../detection/isInCheck';
import { isCheckmate } from '../detection/isCheckmate';
import { isStalemate } from '../detection/isStalemate';

export class GameController {
  private state: BoardState;
  private selectedSquare: Square | null;
  private legalMovesForSelected: Move[];
  private gameStatus: 'playing' | 'check' | 'checkmate' | 'stalemate';

  constructor() {
    try {
      this.state = createInitialBoard();
    } catch (err) {
      throw new Error(`GameController: failed to create initial board: ${err}`);
    }
    this.selectedSquare = null;
    this.legalMovesForSelected = [];
    this.gameStatus = 'playing';
  }

  getState(): BoardState {
    return this.state;
  }

  getSelectedSquare(): Square | null {
    return this.selectedSquare;
  }

  getLegalMovesForSelected(): Move[] {
    return this.legalMovesForSelected;
  }

  getGameStatus(): 'playing' | 'check' | 'checkmate' | 'stalemate' {
    return this.gameStatus;
  }

  selectSquare(row: number, col: number): void {
    try {
      if (this.gameStatus === 'checkmate' || this.gameStatus === 'stalemate') {
        return;
      }

      const board = this.state.board;
      const activeColor = this.state.activeColor;
      const targetPiece = board[row] != null ? board[row][col] : null;

      if (this.selectedSquare === null) {
        // No piece currently selected
        if (targetPiece != null && targetPiece.color === activeColor) {
          this.selectedSquare = { row, col };
          try {
            this.legalMovesForSelected = getLegalMoves(this.state, { row, col });
          } catch (err) {
            throw new Error(`GameController.selectSquare: failed to get legal moves: ${err}`);
          }
        }
        // If no piece of active color, do nothing
      } else {
        // A piece is currently selected
        const isLegalTarget = this.legalMovesForSelected.some(
          (move) => move.to.row === row && move.to.col === col
        );

        if (isLegalTarget) {
          // Find the matching move (may have special flags like castling, en passant, promotion)
          const moveToApply = this.legalMovesForSelected.find(
            (move) => move.to.row === row && move.to.col === col
          );

          if (moveToApply == null) {
            // Shouldn't happen, but guard anyway
            this.selectedSquare = null;
            this.legalMovesForSelected = [];
            return;
          }

          try {
            this.state = applyMove(this.state, moveToApply);
          } catch (err) {
            throw new Error(`GameController.selectSquare: failed to apply move: ${err}`);
          }

          this.selectedSquare = null;
          this.legalMovesForSelected = [];

          // After move, determine new game status for the opponent (now activeColor)
          const opponentColor = this.state.activeColor;

          try {
            if (isCheckmate(this.state, opponentColor)) {
              this.gameStatus = 'checkmate';
            } else if (isStalemate(this.state, opponentColor)) {
              this.gameStatus = 'stalemate';
            } else if (isInCheck(this.state.board, opponentColor)) {
              this.gameStatus = 'check';
            } else {
              this.gameStatus = 'playing';
            }
          } catch (err) {
            throw new Error(`GameController.selectSquare: failed to detect game status: ${err}`);
          }
        } else if (targetPiece != null && targetPiece.color === activeColor) {
          // Reselect own piece
          this.selectedSquare = { row, col };
          try {
            this.legalMovesForSelected = getLegalMoves(this.state, { row, col });
          } catch (err) {
            throw new Error(`GameController.selectSquare: failed to get legal moves on reselect: ${err}`);
          }
        } else {
          // Deselect
          this.selectedSquare = null;
          this.legalMovesForSelected = [];
        }
      }
    } catch (err) {
      if (err instanceof Error && err.message.startsWith('GameController')) {
        throw err;
      }
      throw new Error(`GameController.selectSquare: unexpected error: ${err}`);
    }
  }
}