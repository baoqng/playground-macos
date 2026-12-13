// bloom-deps:
import type { GameState, Position, Move, Piece, MoveRecord, Color, GameStatus } from '../types';
import { createInitialBoard } from '../boardUtils';
import { applyMove } from '../moves/applyMove';
import { getValidMoves } from '../validation/getValidMoves';
import { isCheckmate } from '../validation/isCheckmate';
import { isStalemate } from '../validation/isStalemate';

export class GameController {
  private board: (Piece | null)[][];
  private activeColor: Color;
  private moveHistory: MoveRecord[];
  private status: GameStatus;
  private selectedPos: Position | null;
  private validMoves: Move[];

  constructor() {
    this.board = [];
    this.activeColor = 'red';
    this.moveHistory = [];
    this.status = 'playing';
    this.selectedPos = null;
    this.validMoves = [];
    this.initGame();
  }

  initGame(): void {
    try {
      this.board = createInitialBoard();
      this.activeColor = 'red';
      this.moveHistory = [];
      this.status = 'playing';
      this.selectedPos = null;
      this.validMoves = [];
    } catch (error) {
      throw new Error(`GameController.initGame failed: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  getGameState(): GameState {
    try {
      return {
        board: this.board,
        activeColor: this.activeColor,
        moveHistory: this.moveHistory,
        status: this.status,
        selectedPos: this.selectedPos,
        validMoves: this.validMoves,
      };
    } catch (error) {
      throw new Error(`GameController.getGameState failed: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  selectPiece(pos: Position): void {
    try {
      if (this.status !== 'playing') {
        return;
      }

      const cell = this.board[pos.row][pos.col];

      if (cell === null || cell === undefined || cell.color !== this.activeColor) {
        this.selectedPos = null;
        this.validMoves = [];
        return;
      }

      this.selectedPos = pos;

      try {
        this.validMoves = getValidMoves(this.board, pos, this.activeColor);
      } catch (error) {
        this.validMoves = [];
        throw new Error(`getValidMoves failed in selectPiece: ${error instanceof Error ? error.message : String(error)}`);
      }
    } catch (error) {
      throw new Error(`GameController.selectPiece failed: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  makeMove(move: Move): boolean {
    try {
      if (this.status !== 'playing') {
        return false;
      }

      const isValid = this.validMoves.some(
        (vm) =>
          vm.from.row === move.from.row &&
          vm.from.col === move.from.col &&
          vm.to.row === move.to.row &&
          vm.to.col === move.to.col
      );

      if (!isValid) {
        return false;
      }

      const captured: Piece | null = this.board[move.to.row][move.to.col] ?? null;
      const piece: Piece | null = this.board[move.from.row][move.from.col];

      if (piece === null || piece === undefined) {
        return false;
      }

      let newBoard: (Piece | null)[][];
      try {
        newBoard = applyMove(this.board, move);
      } catch (error) {
        throw new Error(`applyMove failed in makeMove: ${error instanceof Error ? error.message : String(error)}`);
      }

      this.board = newBoard;

      const record: MoveRecord = {
        from: move.from,
        to: move.to,
        piece,
        captured,
      };
      this.moveHistory.push(record);

      this.activeColor = this.activeColor === 'red' ? 'black' : 'red';

      this.selectedPos = null;
      this.validMoves = [];

      try {
        if (isCheckmate(this.board, this.activeColor)) {
          if (this.activeColor === 'black') {
            this.status = 'red_wins';
          } else {
            this.status = 'black_wins';
          }
        } else if (isStalemate(this.board, this.activeColor)) {
          this.status = 'draw';
        }
      } catch (error) {
        throw new Error(`Game-over check failed in makeMove: ${error instanceof Error ? error.message : String(error)}`);
      }

      return true;
    } catch (error) {
      throw new Error(`GameController.makeMove failed: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  getCapturedPieces(): { red: Piece[]; black: Piece[] } {
    try {
      const red: Piece[] = [];
      const black: Piece[] = [];

      for (const record of this.moveHistory) {
        if (record.captured !== null && record.captured !== undefined) {
          if (record.captured.color === 'red') {
            red.push(record.captured);
          } else if (record.captured.color === 'black') {
            black.push(record.captured);
          }
        }
      }

      return { red, black };
    } catch (error) {
      throw new Error(`GameController.getCapturedPieces failed: ${error instanceof Error ? error.message : String(error)}`);
    }
  }
}