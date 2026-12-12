// bloom-deps:
import { GameState, GameStatus, Position, Move, Color, Piece, MoveHistoryEntry } from '../types';
import { initBoard } from '../board/initBoard';
import { boardToString } from '../board/boardToString';
import { applyMove } from '../board/applyMove';
import { getLegalMoves } from '../validation/getLegalMoves';
import { checkGameOver } from '../validation/checkGameOver';

export class GameController {
  private board: import('../types').BoardState;
  private currentTurn: Color;
  private selectedPosition: Position | null;
  private validMoves: Move[];
  private moveHistory: MoveHistoryEntry[];
  private capturedByRed: Piece[];
  private capturedByBlack: Piece[];
  private status: GameStatus;
  private initialBoardSnapshot: string;

  constructor() {
    try {
      this.board = initBoard();
    } catch (err) {
      throw new Error(`GameController: failed to initialize board: ${err}`);
    }

    this.currentTurn = 'red';
    this.selectedPosition = null;
    this.validMoves = [];
    this.moveHistory = [];
    this.capturedByRed = [];
    this.capturedByBlack = [];
    this.status = 'playing';

    try {
      this.initialBoardSnapshot = boardToString(this.board);
    } catch (err) {
      throw new Error(`GameController: failed to compute initial board snapshot: ${err}`);
    }
  }

  getState(): GameState {
    try {
      return {
        board: this.board,
        currentTurn: this.currentTurn,
        selectedPosition: this.selectedPosition,
        validMoves: this.validMoves,
        moveHistory: this.moveHistory,
        capturedByRed: this.capturedByRed,
        capturedByBlack: this.capturedByBlack,
        status: this.status,
      };
    } catch (err) {
      throw new Error(`GameController.getState: failed to build state snapshot: ${err}`);
    }
  }

  selectPiece(pos: Position): void {
    try {
      if (this.status !== 'playing') {
        return;
      }

      const piece = this.board[pos.row][pos.col];

      if (piece === null || piece === undefined || piece.color !== this.currentTurn) {
        this.selectedPosition = null;
        this.validMoves = [];
        return;
      }

      this.selectedPosition = pos;

      try {
        this.validMoves = getLegalMoves(this.board, pos, this.currentTurn);
      } catch (err) {
        throw new Error(`GameController.selectPiece: getLegalMoves failed: ${err}`);
      }
    } catch (err) {
      if (err instanceof Error && err.message.startsWith('GameController.selectPiece:')) {
        throw err;
      }
      throw new Error(`GameController.selectPiece: unexpected error: ${err}`);
    }
  }

  makeMove(move: Move): boolean {
    try {
      if (this.status !== 'playing') {
        return false;
      }

      const foundMove = this.validMoves.find(
        (vm) =>
          vm.from.row === move.from.row &&
          vm.from.col === move.from.col &&
          vm.to.row === move.to.row &&
          vm.to.col === move.to.col
      );

      if (!foundMove) {
        return false;
      }

      if (foundMove.captured !== undefined) {
        if (this.currentTurn === 'red') {
          this.capturedByRed.push(foundMove.captured);
        } else {
          this.capturedByBlack.push(foundMove.captured);
        }
      }

      try {
        this.board = applyMove(this.board, foundMove);
      } catch (err) {
        throw new Error(`GameController.makeMove: applyMove failed: ${err}`);
      }

      let boardSnapshot: string;
      try {
        boardSnapshot = boardToString(this.board);
      } catch (err) {
        throw new Error(`GameController.makeMove: boardToString failed: ${err}`);
      }

      const newTurn: Color = this.currentTurn === 'red' ? 'black' : 'red';
      this.currentTurn = newTurn;

      const historyEntry: MoveHistoryEntry = {
        move: foundMove,
        boardSnapshot,
        turnAfterMove: this.currentTurn,
      };

      this.moveHistory.push(historyEntry);

      const repetitionCount = this.moveHistory.filter(
        (entry) =>
          entry.boardSnapshot === boardSnapshot &&
          entry.turnAfterMove === this.currentTurn
      ).length;

      if (repetitionCount >= 3) {
        this.status = 'draw';
      }

      if (this.status === 'playing') {
        try {
          const gameOverStatus = checkGameOver(this.board, this.currentTurn);
          this.status = gameOverStatus;
        } catch (err) {
          throw new Error(`GameController.makeMove: checkGameOver failed: ${err}`);
        }
      }

      this.selectedPosition = null;
      this.validMoves = [];

      return true;
    } catch (err) {
      if (err instanceof Error && err.message.startsWith('GameController.makeMove:')) {
        throw err;
      }
      throw new Error(`GameController.makeMove: unexpected error: ${err}`);
    }
  }

  handleCellClick(pos: Position): void {
    try {
      if (this.status !== 'playing') {
        return;
      }

      if (this.selectedPosition !== null) {
        const targetMove = this.validMoves.find(
          (vm) => vm.to.row === pos.row && vm.to.col === pos.col
        );

        if (targetMove !== undefined) {
          try {
            this.makeMove(targetMove);
          } catch (err) {
            throw new Error(`GameController.handleCellClick: makeMove failed: ${err}`);
          }
          return;
        }
      }

      try {
        this.selectPiece(pos);
      } catch (err) {
        throw new Error(`GameController.handleCellClick: selectPiece failed: ${err}`);
      }
    } catch (err) {
      if (err instanceof Error && err.message.startsWith('GameController.handleCellClick:')) {
        throw err;
      }
      throw new Error(`GameController.handleCellClick: unexpected error: ${err}`);
    }
  }
}