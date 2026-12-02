import {
  PieceType,
  PieceColor,
  MoveType,
  GameStatus,
  Position,
  Piece,
  Square,
  Board,
  Move,
  CastlingRights,
  GameState,
} from './types';

import {
  createInitialBoard,
  cloneBoard,
  getPieceAt,
  setPieceAt,
  isInBounds,
  posToAlgebraic,
  algebraicToPos,
  positionsEqual,
  boardToFEN,
} from './boardUtils';

import { applyMove } from './moveExecution';

import {
  isKingInCheck,
  wouldMoveExposeCheck,
  filterLegalMoves,
  getAllLegalMoves,
} from './legalMoveFilter';

import { detectGameStatus, GameStatusResult } from './gameStatus';

function createInitialGameState(): GameState {
  const board = createInitialBoard();
  return {
    board,
    currentTurn: PieceColor.White,
    castlingRights: {
      whiteKingside: true,
      whiteQueenside: true,
      blackKingside: true,
      blackQueenside: true,
    },
    enPassantTarget: null,
    halfMoveClock: 0,
    fullMoveNumber: 1,
    moveHistory: [],
    capturedPieces: [],
    status: GameStatus.Active,
    positionHistory: [],
  };
}

export class GameController {
  private gameState: GameState;
  private selectedSquare: Position | null = null;
  private highlightedMoves: Move[] = [];
  private awaitingPromotion: boolean = false;
  private pendingPromotionMove: Move | null = null;
  private stateChangeCallbacks: Array<(state: GameState) => void> = [];

  constructor() {
    this.gameState = createInitialGameState();
  }

  newGame(): void {
    this.gameState = createInitialGameState();
    this.selectedSquare = null;
    this.highlightedMoves = [];
    this.awaitingPromotion = false;
    this.pendingPromotionMove = null;
    this.notifyStateChange();
  }

  selectSquare(pos: Position): void {
    if (typeof pos !== 'object' || pos === null) {
      throw new TypeError('pos must be a Position object');
    }
    if (typeof pos.row !== 'number' || typeof pos.col !== 'number') {
      throw new TypeError('pos.row and pos.col must be numbers');
    }
    if (!isInBounds(pos)) {
      throw new Error('Position is out of bounds');
    }

    if (this.awaitingPromotion) {
      return;
    }

    const isDraw =
      this.gameState.status === GameStatus.Checkmate ||
      this.gameState.status === GameStatus.Stalemate ||
      this.gameState.status === GameStatus.DrawInsufficientMaterial ||
      this.gameState.status === GameStatus.DrawThreefoldRepetition ||
      this.gameState.status === GameStatus.DrawFiftyMoveRule;

    if (isDraw) {
      return;
    }

    const piece = getPieceAt(this.gameState.board, pos);

    // If a square is already selected, try to make a move
    if (this.selectedSquare !== null) {
      // Check if clicking on a highlighted move destination
      const matchingMove = this.highlightedMoves.find(
        (m) => positionsEqual(m.to, pos)
      );

      if (matchingMove) {
        this.executeMove(matchingMove);
        return;
      }

      // If clicking on own piece, switch selection
      if (piece && piece.color === this.gameState.currentTurn) {
        this.selectedSquare = pos;
        this.highlightedMoves = this.getMovesForSquare(pos);
        this.notifyStateChange();
        return;
      }

      // Otherwise deselect
      this.selectedSquare = null;
      this.highlightedMoves = [];
      this.notifyStateChange();
      return;
    }

    // No square selected yet — select if it's the current player's piece
    if (piece && piece.color === this.gameState.currentTurn) {
      this.selectedSquare = pos;
      this.highlightedMoves = this.getMovesForSquare(pos);
      this.notifyStateChange();
      return;
    }

    // Clicked empty or opponent square with no selection
    this.selectedSquare = null;
    this.highlightedMoves = [];
    this.notifyStateChange();
  }

  private getMovesForSquare(pos: Position): Move[] {
    try {
      const allLegal = getAllLegalMoves(this.gameState, this.gameState.currentTurn);
      return allLegal.filter((m) => positionsEqual(m.from, pos));
    } catch (err) {
      console.error('Error getting moves for square:', err);
      throw err;
    }
  }

  private executeMove(move: Move): void {
    try {
      // Check if this is a promotion move
      const isPromotion =
        move.moveType === MoveType.Promotion ||
        move.moveType === MoveType.PromotionCapture;

      if (isPromotion && !move.promotionPiece) {
        // Await promotion choice
        this.awaitingPromotion = true;
        this.pendingPromotionMove = move;
        this.selectedSquare = null;
        this.highlightedMoves = [];
        this.notifyStateChange();
        return;
      }

      this.applyMoveToState(move);
    } catch (err) {
      console.error('Error executing move:', err);
      throw err;
    }
  }

  private applyMoveToState(move: Move): void {
    try {
      const newState = applyMove(this.gameState, move);
      const statusResult = detectGameStatus(newState);
      this.gameState = {
        ...newState,
        status: statusResult.status,
      };
      this.selectedSquare = null;
      this.highlightedMoves = [];
      this.awaitingPromotion = false;
      this.pendingPromotionMove = null;
      this.notifyStateChange();
    } catch (err) {
      console.error('Error applying move to state:', err);
      throw err;
    }
  }

  getHighlightedMoves(): Move[] {
    return [...this.highlightedMoves];
  }

  makeMove(move: Move): void {
    if (typeof move !== 'object' || move === null) {
      throw new TypeError('move must be a Move object');
    }
    if (!move.from || !move.to || !move.piece) {
      throw new TypeError('move must have from, to, and piece fields');
    }
    if (typeof move.from.row !== 'number' || typeof move.from.col !== 'number') {
      throw new TypeError('move.from must have numeric row and col');
    }
    if (typeof move.to.row !== 'number' || typeof move.to.col !== 'number') {
      throw new TypeError('move.to must have numeric row and col');
    }
    if (!isInBounds(move.from) || !isInBounds(move.to)) {
      throw new Error('Move positions are out of bounds');
    }

    if (this.awaitingPromotion) {
      throw new Error('Cannot make a move while awaiting pawn promotion');
    }

    const isDone =
      this.gameState.status === GameStatus.Checkmate ||
      this.gameState.status === GameStatus.Stalemate ||
      this.gameState.status === GameStatus.DrawInsufficientMaterial ||
      this.gameState.status === GameStatus.DrawThreefoldRepetition ||
      this.gameState.status === GameStatus.DrawFiftyMoveRule;

    if (isDone) {
      throw new Error('Game is already over');
    }

    // Validate move is legal
    try {
      const allLegal = getAllLegalMoves(this.gameState, this.gameState.currentTurn);
      const isLegal = allLegal.some(
        (m) =>
          positionsEqual(m.from, move.from) &&
          positionsEqual(m.to, move.to) &&
          m.moveType === move.moveType
      );

      if (!isLegal) {
        // Silently ignore illegal moves — do not throw, do not change state
        return;
      }

      this.executeMove(move);
    } catch (err) {
      console.error('Error in makeMove:', err);
      throw err;
    }
  }

  promotePawn(pieceType: PieceType): void {
    if (typeof pieceType !== 'string') {
      throw new TypeError('pieceType must be a string PieceType');
    }

    const validTypes = [
      PieceType.Queen,
      PieceType.Rook,
      PieceType.Bishop,
      PieceType.Knight,
    ];
    if (!validTypes.includes(pieceType as PieceType)) {
      throw new Error(
        'Invalid promotion piece type. Must be queen, rook, bishop, or knight'
      );
    }

    if (!this.awaitingPromotion || !this.pendingPromotionMove) {
      // No promotion pending — silently ignore
      return;
    }

    try {
      const promotionMove: Move = {
        ...this.pendingPromotionMove,
        promotionPiece: pieceType,
      };

      this.applyMoveToState(promotionMove);
    } catch (err) {
      console.error('Error promoting pawn:', err);
      throw err;
    }
  }

  getCurrentState(): GameState {
    return {
      ...this.gameState,
      board: cloneBoard(this.gameState.board),
      moveHistory: [...this.gameState.moveHistory],
      capturedPieces: [...this.gameState.capturedPieces],
      positionHistory: [...this.gameState.positionHistory],
      castlingRights: { ...this.gameState.castlingRights },
    };
  }

  getMoveHistory(): Move[] {
    return [...this.gameState.moveHistory];
  }

  getCapturedPieces(): Piece[] {
    return [...this.gameState.capturedPieces];
  }

  getSelectedSquare(): Position | null {
    return this.selectedSquare ? { ...this.selectedSquare } : null;
  }

  isAwaitingPromotion(): boolean {
    return this.awaitingPromotion;
  }

  getPendingPromotionMove(): Move | null {
    return this.pendingPromotionMove ? { ...this.pendingPromotionMove } : null;
  }

  onStateChange(callback: (state: GameState) => void): void {
    if (typeof callback !== 'function') {
      throw new TypeError('callback must be a function');
    }
    this.stateChangeCallbacks.push(callback);
  }

  private notifyStateChange(): void {
    const state = this.getCurrentState();
    for (const cb of this.stateChangeCallbacks) {
      try {
        cb(state);
      } catch (err) {
        console.error('Error in state change callback:', err);
      }
    }
  }
}