// bloom-deps:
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
  createInitialBoard,
  createInitialCastlingRights,
  createInitialGameState,
} from './types';
import { cloneBoard } from './board';
import { getPieceAt, setPieceAt, isInBounds } from './board';
// Note: cloneBoard already imported above from './board'
import { getRawMoveCandidates } from './movePatterns';
import { getEnPassantMoves, getCastlingMoves } from './specialMoves';
import { applyMove, isKingInCheck, findKingPosition } from './moveExecution';
import { getLegalMoves, getAllLegalMoves } from './legalMoves';

export {
  PieceType,
  PieceColor,
  MoveType,
  GameStatus,
  GameState,
  Position,
  Piece,
  Square,
  Board,
  Move,
  CastlingRights,
} from './types';

export {
  createInitialBoard,
  cloneBoard,
  getPieceAt,
  setPieceAt,
  isInBounds,
} from './board';

export {
  getRawMoveCandidates,
  getPawnMoves,
  getRookMoves,
  getBishopMoves,
  getQueenMoves,
  getKnightMoves,
  getKingMoves,
  getSlidingMoves,
} from './movePatterns';

export { getEnPassantMoves, getCastlingMoves } from './specialMoves';

export {
  findKingPosition,
  isSquareAttacked,
  isKingInCheck,
  applyMove,
} from './moveExecution';

export { getLegalMoves, getAllLegalMoves } from './legalMoves';

function computeNewCastlingRights(
  rights: CastlingRights,
  move: Move,
  board: Board
): CastlingRights {
  const updated: CastlingRights = { ...rights };

  const piece = getPieceAt(board, move.from);

  if (piece?.type === PieceType.King) {
    if (piece.color === PieceColor.White) {
      updated.whiteKingside = false;
      updated.whiteQueenside = false;
    } else {
      updated.blackKingside = false;
      updated.blackQueenside = false;
    }
  }

  if (piece?.type === PieceType.Rook) {
    if (piece.color === PieceColor.White) {
      if (move.from.row === 7 && move.from.col === 0) updated.whiteQueenside = false;
      if (move.from.row === 7 && move.from.col === 7) updated.whiteKingside = false;
    } else {
      if (move.from.row === 0 && move.from.col === 0) updated.blackQueenside = false;
      if (move.from.row === 0 && move.from.col === 7) updated.blackKingside = false;
    }
  }

  // If a rook square is captured, revoke rights for that rook
  if (move.type === MoveType.Capture || move.type === MoveType.PromotionCapture) {
    if (move.to.row === 7 && move.to.col === 0) updated.whiteQueenside = false;
    if (move.to.row === 7 && move.to.col === 7) updated.whiteKingside = false;
    if (move.to.row === 0 && move.to.col === 0) updated.blackQueenside = false;
    if (move.to.row === 0 && move.to.col === 7) updated.blackKingside = false;
  }

  return updated;
}

function computeEnPassantTarget(move: Move, board: Board): Position | null {
  const piece = getPieceAt(board, move.from);
  if (move.type === MoveType.DoublePawnPush && piece?.type === PieceType.Pawn) {
    const epRow = move.from.row === 6 ? 5 : 2;
    return { row: epRow, col: move.from.col };
  }
  return null;
}

function determineGameStatus(state: GameState, currentColor: PieceColor): GameStatus {
  const inCheck = isKingInCheck(state.board, currentColor);
  const allMoves = getAllLegalMoves(state, currentColor);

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

export class GameManager {
  private gameState: GameState;

  constructor() {
    this.gameState = createInitialGameState();
  }

  getGameState(): GameState {
    return cloneGameState(this.gameState);
  }

  getLegalMovesForPosition(position: Position): Move[] {
    if (!validatePosition(position)) {
      throw new TypeError('Invalid position: must have numeric row and col properties');
    }

    if (!isInBounds(position)) {
      return [];
    }

    return getLegalMoves(this.gameState, position);
  }

  makeMove(from: Position, to: Position): boolean {
    if (!validatePosition(from)) {
      throw new TypeError('Invalid "from" position: must have numeric row and col properties');
    }
    if (!validatePosition(to)) {
      throw new TypeError('Invalid "to" position: must have numeric row and col properties');
    }

    if (!isInBounds(from) || !isInBounds(to)) {
      return false;
    }

    const piece = getPieceAt(this.gameState.board, from);
    if (piece === null) {
      return false;
    }

    if (piece.color !== this.gameState.currentTurn) {
      return false;
    }

    const legalMoves = getLegalMoves(this.gameState, from);
    const matchingMove = legalMoves.find(
      (m) => m.to.row === to.row && m.to.col === to.col
    );

    if (!matchingMove) {
      return false;
    }

    // Compute new castling rights BEFORE applying the move (we need the current board)
    const newCastlingRights = computeNewCastlingRights(
      this.gameState.castlingRights,
      matchingMove,
      this.gameState.board
    );

    // Compute en passant target BEFORE applying the move
    const newEnPassantTarget = computeEnPassantTarget(matchingMove, this.gameState.board);

    // Apply the move to the board
    const newBoard = applyMove(this.gameState.board, matchingMove);

    // Toggle turn
    const nextTurn = oppositeColor(this.gameState.currentTurn);

    // Build the new state (without status yet)
    const intermediateState: GameState = {
      board: newBoard,
      currentTurn: nextTurn,
      castlingRights: newCastlingRights,
      enPassantTarget: newEnPassantTarget,
      status: GameStatus.Active,
      moveHistory: [...this.gameState.moveHistory, matchingMove],
    };

    // Determine game status for the next player
    const newStatus = determineGameStatus(intermediateState, nextTurn);

    this.gameState = {
      ...intermediateState,
      status: newStatus,
    };

    return true;
  }

  resetGame(): void {
    this.gameState = createInitialGameState();
  }
}