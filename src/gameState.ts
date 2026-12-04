// bloom-deps:
import {
  Board,
  Color,
  GameContext,
  GameStatus,
  Move,
  Piece,
  PieceType,
  Position,
  CastlingRights,
} from './types';
import { createInitialBoard } from './boardSetup';
import { getLegalMoves, getAllLegalMoves, isKingInCheck, isSquareAttacked } from './checkDetection';
import { applyMove, cloneBoard } from './boardMutation';
import { getEnPassantMoves, getCastlingMoves, applyPromotion } from './specialMoves';
import { getPseudoLegalMoves } from './moveGeneration';

export {
  Board,
  Color,
  GameContext,
  GameStatus,
  Move,
  Piece,
  PieceType,
  Position,
  CastlingRights,
} from './types';
export { createInitialBoard } from './boardSetup';
export { getLegalMoves, getAllLegalMoves, isKingInCheck, isSquareAttacked } from './checkDetection';
export { applyMove, cloneBoard } from './boardMutation';
export { getEnPassantMoves, getCastlingMoves, applyPromotion } from './specialMoves';
export {
  getPawnMoves,
  getRookMoves,
  getKnightMoves,
  getBishopMoves,
  getQueenMoves,
  getKingMoves,
  getPseudoLegalMoves,
} from './moveGeneration';
export type { ApplyMoveResult } from './boardMutation';

function createInitialCastlingRights(): CastlingRights {
  return {
    whiteKingside: true,
    whiteQueenside: true,
    blackKingside: true,
    blackQueenside: true,
  };
}

function createInitialContext(): GameContext {
  return {
    currentTurn: Color.White,
    castlingRights: createInitialCastlingRights(),
    enPassantTarget: null,
    moveHistory: [],
  };
}

function computeStatus(board: Board, context: GameContext): GameStatus {
  const { currentTurn } = context;
  const inCheck = isKingInCheck(board, currentTurn);
  const allMoves = getAllLegalMoves(board, currentTurn, context);

  if (allMoves.length === 0) {
    if (inCheck) {
      return GameStatus.Checkmate;
    }
    return GameStatus.Stalemate;
  }

  if (inCheck) {
    return GameStatus.Check;
  }

  return GameStatus.Active;
}

export class GameState {
  private board: Board;
  private context: GameContext;
  private status: GameStatus;

  constructor() {
    this.board = createInitialBoard();
    this.context = createInitialContext();
    this.status = GameStatus.Active;
  }

  getBoard(): Board {
    return cloneBoard(this.board);
  }

  getCurrentTurn(): Color {
    return this.context.currentTurn;
  }

  getStatus(): GameStatus {
    return this.status;
  }

  getGameContext(): GameContext {
    return {
      currentTurn: this.context.currentTurn,
      castlingRights: { ...this.context.castlingRights },
      enPassantTarget: this.context.enPassantTarget
        ? { ...this.context.enPassantTarget }
        : null,
      moveHistory: [...this.context.moveHistory],
    };
  }

  getLegalMovesForPiece(pos: Position): Move[] {
    if (
      pos === null ||
      pos === undefined ||
      typeof pos.row !== 'number' ||
      typeof pos.col !== 'number'
    ) {
      throw new TypeError('pos must be a Position with numeric row and col');
    }
    const { row, col } = pos;
    if (row < 0 || row > 7 || col < 0 || col > 7) {
      return [];
    }
    const piece = this.board[row][col];
    if (!piece) {
      return [];
    }
    if (piece.color !== this.context.currentTurn) {
      return [];
    }
    return getLegalMoves(this.board, pos, this.context);
  }

  makeMove(from: Position, to: Position): boolean {
    if (
      from === null ||
      from === undefined ||
      typeof from.row !== 'number' ||
      typeof from.col !== 'number'
    ) {
      throw new TypeError('from must be a Position with numeric row and col');
    }
    if (
      to === null ||
      to === undefined ||
      typeof to.row !== 'number' ||
      typeof to.col !== 'number'
    ) {
      throw new TypeError('to must be a Position with numeric row and col');
    }

    const { row: fromRow, col: fromCol } = from;
    const { row: toRow, col: toCol } = to;

    if (
      fromRow < 0 || fromRow > 7 ||
      fromCol < 0 || fromCol > 7 ||
      toRow < 0 || toRow > 7 ||
      toCol < 0 || toCol > 7
    ) {
      return false;
    }

    if (this.status === GameStatus.Checkmate || this.status === GameStatus.Stalemate) {
      return false;
    }

    const piece = this.board[fromRow][fromCol];
    if (!piece) {
      return false;
    }

    // Guard: reject moves where piece color !== currentTurn
    if (piece.color !== this.context.currentTurn) {
      return false;
    }

    const legalMoves = getLegalMoves(this.board, from, this.context);
    const matchingMove = legalMoves.find(
      (m) => m.to.row === toRow && m.to.col === toCol
    );

    if (!matchingMove) {
      return false;
    }

    const result = applyMove(this.board, matchingMove, this.context);
    this.board = result.board;
    this.context = result.gameContext;
    this.status = computeStatus(this.board, this.context);

    return true;
  }

  reset(): void {
    this.board = createInitialBoard();
    this.context = createInitialContext();
    this.status = GameStatus.Active;
  }
}