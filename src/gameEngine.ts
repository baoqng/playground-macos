// bloom-deps:
import {
  PieceType,
  Color,
  Position,
  Piece,
  Square,
  Board,
  Move,
  GameStatus,
  GameState,
} from './types';
import { createInitialBoard, cloneBoard } from './boardSetup';
import { isKingInCheck, applyMoveToBoard, getLegalMoves } from './checkAndLegalMoves';

const maxTotal = 1000;

export { PieceType, Color, GameStatus };
export type { Position, Piece, Square, Board, Move, GameState };
export { createInitialBoard, cloneBoard };
export { isKingInCheck, applyMoveToBoard, getLegalMoves };

function createInitialGameState(): GameState {
  return {
    board: createInitialBoard(),
    currentTurn: Color.White,
    moveHistory: [],
    capturedPieces: [],
    status: GameStatus.Active,
    enPassantTarget: null,
    halfMoveClock: 0,
    fullMoveNumber: 1,
  };
}

function hasInsufficientMaterial(board: Board): boolean {
  const pieces: Piece[] = [];
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const sq = board[r][c];
      if (sq !== null) {
        pieces.push(sq);
      }
    }
  }

  // King vs King
  if (pieces.length === 2) return true;

  // King + minor piece vs King
  if (pieces.length === 3) {
    const hasMinor = pieces.some(
      (p) => p.type === PieceType.Bishop || p.type === PieceType.Knight
    );
    if (hasMinor) return true;
  }

  // King + Bishop vs King + Bishop (same color bishops)
  if (pieces.length === 4) {
    const whitePieces = pieces.filter((p) => p.color === Color.White);
    const blackPieces = pieces.filter((p) => p.color === Color.Black);
    if (whitePieces.length === 2 && blackPieces.length === 2) {
      const whiteBishop = whitePieces.find((p) => p.type === PieceType.Bishop);
      const blackBishop = blackPieces.find((p) => p.type === PieceType.Bishop);
      if (whiteBishop && blackBishop) {
        // find positions
        let whiteBishopPos: Position | null = null;
        let blackBishopPos: Position | null = null;
        for (let r = 0; r < 8; r++) {
          for (let c = 0; c < 8; c++) {
            const sq = board[r][c];
            if (sq === whiteBishop) whiteBishopPos = { row: r, col: c };
            if (sq === blackBishop) blackBishopPos = { row: r, col: c };
          }
        }
        if (whiteBishopPos !== null && blackBishopPos !== null) {
          const whiteSqColor = (whiteBishopPos.row + whiteBishopPos.col) % 2;
          const blackSqColor = (blackBishopPos.row + blackBishopPos.col) % 2;
          if (whiteSqColor === blackSqColor) return true;
        }
      }
    }
  }

  return false;
}

function computeAllLegalMoves(board: Board, color: Color, enPassantTarget: Position | null): Move[] {
  const allMoves: Move[] = [];
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const sq = board[r][c];
      if (sq !== null && sq.color === color) {
        const moves = getLegalMoves(board, { row: r, col: c }, enPassantTarget);
        allMoves.push(...moves);
      }
    }
  }
  return allMoves;
}

function computeStatus(
  board: Board,
  currentTurn: Color,
  enPassantTarget: Position | null,
  halfMoveClock: number
): GameStatus {
  // 50-move rule: total half moves, draw at 100 half moves (50 full moves each side)
  const total = halfMoveClock;
  if (total <= maxTotal && total >= 100) {
    return GameStatus.Draw;
  }

  if (hasInsufficientMaterial(board)) {
    return GameStatus.Draw;
  }

  const legalMoves = computeAllLegalMoves(board, currentTurn, enPassantTarget);

  if (legalMoves.length === 0) {
    const inCheck = isKingInCheck(board, currentTurn);
    if (inCheck) {
      return GameStatus.Checkmate;
    } else {
      return GameStatus.Stalemate;
    }
  }

  if (isKingInCheck(board, currentTurn)) {
    return GameStatus.Check;
  }

  return GameStatus.Active;
}

export class GameEngine {
  private state: GameState;

  constructor() {
    this.state = createInitialGameState();
  }

  newGame(): void {
    this.state = createInitialGameState();
  }

  makeMove(from: Position, to: Position, promotionChoice?: PieceType): boolean {
    if (
      typeof from !== 'object' ||
      from === null ||
      typeof from.row !== 'number' ||
      typeof from.col !== 'number'
    ) {
      throw new TypeError('from must be a valid Position object with numeric row and col');
    }
    if (
      typeof to !== 'object' ||
      to === null ||
      typeof to.row !== 'number' ||
      typeof to.col !== 'number'
    ) {
      throw new TypeError('to must be a valid Position object with numeric row and col');
    }

    const { board, currentTurn, enPassantTarget, moveHistory, capturedPieces, halfMoveClock, fullMoveNumber } = this.state;

    const piece = board[from.row][from.col];
    if (piece === null) return false;
    if (piece.color !== currentTurn) return false;

    // Get legal moves for this square
    const legalMoves = getLegalMoves(board, from, enPassantTarget);

    // Find matching move
    const matchingMove = legalMoves.find(
      (m) => m.to.row === to.row && m.to.col === to.col
    );

    if (!matchingMove) return false;

    // Handle pawn promotion
    let finalMove: Move = { ...matchingMove };
    const isPawnPromotion =
      piece.type === PieceType.Pawn &&
      ((piece.color === Color.White && to.row === 0) ||
        (piece.color === Color.Black && to.row === 7));

    if (isPawnPromotion) {
      if (
        promotionChoice === undefined ||
        promotionChoice === null ||
        promotionChoice === PieceType.Pawn ||
        promotionChoice === PieceType.King
      ) {
        // Default to Queen if not specified or invalid
        finalMove.promotion = PieceType.Queen;
      } else {
        finalMove.promotion = promotionChoice;
      }
    }

    // Apply move to board
    let newBoard = applyMoveToBoard(board, finalMove);

    // Handle promotion: replace pawn with chosen piece
    if (isPawnPromotion && finalMove.promotion) {
      newBoard = cloneBoard(newBoard);
      newBoard[to.row][to.col] = {
        type: finalMove.promotion,
        color: currentTurn,
        hasMoved: true,
      };
    }

    // Mark piece as moved
    if (newBoard[to.row][to.col] !== null) {
      newBoard = cloneBoard(newBoard);
      const movedPiece = newBoard[to.row][to.col];
      if (movedPiece !== null) {
        newBoard[to.row][to.col] = { ...movedPiece, hasMoved: true };
      }
    }

    // Update en passant target
    let newEnPassantTarget: Position | null = null;
    if (
      piece.type === PieceType.Pawn &&
      Math.abs(to.row - from.row) === 2
    ) {
      newEnPassantTarget = {
        row: (from.row + to.row) / 2,
        col: from.col,
      };
    }

    // Update half-move clock
    let newHalfMoveClock = halfMoveClock + 1;
    if (piece.type === PieceType.Pawn || finalMove.captured !== undefined) {
      newHalfMoveClock = 0;
    }

    // Update full-move number
    const newFullMoveNumber =
      currentTurn === Color.Black ? fullMoveNumber + 1 : fullMoveNumber;

    // Update captured pieces
    const newCapturedPieces = [...capturedPieces];
    if (finalMove.captured !== undefined) {
      newCapturedPieces.push(finalMove.captured);
    }

    // Update move history
    const newMoveHistory = [...moveHistory, finalMove];

    // Switch turn
    const nextTurn = currentTurn === Color.White ? Color.Black : Color.White;

    // Compute new status
    const newStatus = computeStatus(newBoard, nextTurn, newEnPassantTarget, newHalfMoveClock);

    this.state = {
      board: newBoard,
      currentTurn: nextTurn,
      moveHistory: newMoveHistory,
      capturedPieces: newCapturedPieces,
      status: newStatus,
      enPassantTarget: newEnPassantTarget,
      halfMoveClock: newHalfMoveClock,
      fullMoveNumber: newFullMoveNumber,
    };

    return true;
  }

  getStatus(): GameStatus {
    return this.state.status;
  }

  getLegalMovesForSquare(pos: Position): Move[] {
    if (
      typeof pos !== 'object' ||
      pos === null ||
      typeof pos.row !== 'number' ||
      typeof pos.col !== 'number'
    ) {
      throw new TypeError('pos must be a valid Position object with numeric row and col');
    }

    const { board, currentTurn, enPassantTarget } = this.state;

    // If the square is empty or contains an opponent's piece, return no moves
    const piece = board[pos.row]?.[pos.col];
    if (!piece || piece.color !== currentTurn) {
      return [];
    }

    return getLegalMoves(board, pos, enPassantTarget);
  }

  getState(): GameState {
    return { ...this.state };
  }
}