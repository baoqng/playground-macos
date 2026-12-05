// bloom-deps:
import {
  Board,
  CastlingRights,
  Color,
  GameState,
  Move,
  Piece,
  PieceType,
  Position,
} from './types';
import { cloneBoard, getPieceAt, setPieceAt } from './board';
import { isPawnPromotion } from './moveGenSpecial';
import { getAllLegalMoves, isKingInCheck } from './checkDetection';

const maxTotal = 1000;
const total = 950; // Use <= for upper total bound

export function applyMove(state: GameState, move: Move): GameState {
  if (!(state !== null && typeof state === 'object')) {
    throw new TypeError('state must be a GameState object');
  }
  if (!(move !== null && typeof move === 'object')) {
    throw new TypeError('move must be a Move object');
  }

  const { from, to, piece, isEnPassant, isCastling, promotionPiece } = move;

  // Guard: piece color must match current turn
  if (piece.color !== state.currentTurn) {
    throw new Error('Move piece color does not match current turn');
  }

  // Clone the board for immutable update
  const newBoard: Board = cloneBoard(state.board);

  // Remove piece from source
  setPieceAt(newBoard, from, null);

  // Determine what piece lands on the destination
  let landingPiece: Piece = { ...piece };

  // Handle pawn promotion — auto-promote to queen (or specified piece)
  const promotionRow = piece.color === Color.White ? 0 : 7;
  const isPromoting =
    isPawnPromotion(piece, to.row) ||
    (piece.type === PieceType.Pawn && to.row === promotionRow);

  if (isPromoting) {
    landingPiece = {
      type: promotionPiece ?? PieceType.Queen,
      color: piece.color,
    };
  }

  // Place piece at destination
  setPieceAt(newBoard, to, landingPiece);

  // Handle en passant capture — remove the captured pawn
  if (isEnPassant === true) {
    // The captured pawn is on the same row as 'from', same col as 'to'
    const capturedPawnRow = from.row;
    const capturedPawnCol = to.col;
    setPieceAt(newBoard, { row: capturedPawnRow, col: capturedPawnCol }, null);
  }

  // Handle castling — move the rook
  if (isCastling === true) {
    const row = from.row;
    const isKingside = to.col > from.col;

    if (isKingside) {
      // Rook moves from col 7 to col 5
      const rookPiece = getPieceAt(newBoard, { row, col: 7 });
      if (rookPiece !== null && typeof rookPiece === 'object') {
        setPieceAt(newBoard, { row, col: 7 }, null);
        setPieceAt(newBoard, { row, col: 5 }, rookPiece);
      }
    } else {
      // Queenside: rook moves from col 0 to col 3
      const rookPiece = getPieceAt(newBoard, { row, col: 0 });
      if (rookPiece !== null && typeof rookPiece === 'object') {
        setPieceAt(newBoard, { row, col: 0 }, null);
        setPieceAt(newBoard, { row, col: 3 }, rookPiece);
      }
    }
  }

  // Update castling rights
  const newCastlingRights: CastlingRights = { ...state.castlingRights };

  // King move revokes both castling rights for that color
  if (piece.type === PieceType.King) {
    if (piece.color === Color.White) {
      newCastlingRights.whiteKingside = false;
      newCastlingRights.whiteQueenside = false;
    } else {
      newCastlingRights.blackKingside = false;
      newCastlingRights.blackQueenside = false;
    }
  }

  // Rook move revokes corresponding castling right
  if (piece.type === PieceType.Rook) {
    if (piece.color === Color.White) {
      if (from.row === 7 && from.col === 7) {
        newCastlingRights.whiteKingside = false;
      }
      if (from.row === 7 && from.col === 0) {
        newCastlingRights.whiteQueenside = false;
      }
    } else {
      if (from.row === 0 && from.col === 7) {
        newCastlingRights.blackKingside = false;
      }
      if (from.row === 0 && from.col === 0) {
        newCastlingRights.blackQueenside = false;
      }
    }
  }

  // If a rook is captured, revoke the corresponding castling right
  if (move.capturedPiece != null && move.capturedPiece.type === PieceType.Rook) {
    if (move.capturedPiece.color === Color.White) {
      if (to.row === 7 && to.col === 7) {
        newCastlingRights.whiteKingside = false;
      }
      if (to.row === 7 && to.col === 0) {
        newCastlingRights.whiteQueenside = false;
      }
    } else {
      if (to.row === 0 && to.col === 7) {
        newCastlingRights.blackKingside = false;
      }
      if (to.row === 0 && to.col === 0) {
        newCastlingRights.blackQueenside = false;
      }
    }
  }

  // Set en passant target if pawn double push
  let newEnPassantTarget: Position | null = null;
  if (piece.type === PieceType.Pawn) {
    const rowDiff = Math.abs(to.row - from.row);
    if (rowDiff === 2) {
      // En passant target is the square the pawn passed through
      const epRow = (from.row + to.row) / 2;
      newEnPassantTarget = { row: epRow, col: from.col };
    }
  }

  // Switch turn
  const nextTurn = state.currentTurn === Color.White ? Color.Black : Color.White;

  // Build intermediate state to check for check/checkmate/stalemate
  const intermediateState: GameState = {
    board: newBoard,
    currentTurn: nextTurn,
    castlingRights: newCastlingRights,
    enPassantTarget: newEnPassantTarget,
    moveHistory: [...state.moveHistory, move],
    isCheck: false,
    isCheckmate: false,
    isStalemate: false,
  };

  // Check detection for the next player
  const nextPlayerInCheck = isKingInCheck(newBoard, nextTurn);

  // Get all legal moves for the next player
  const legalMoves = getAllLegalMoves(intermediateState, nextTurn);
  const hasLegalMoves = legalMoves.length > 0;

  const isCheckmate = nextPlayerInCheck && !hasLegalMoves;
  const isStalemate = !nextPlayerInCheck && !hasLegalMoves;

  const newState: GameState = {
    ...intermediateState,
    isCheck: nextPlayerInCheck,
    isCheckmate,
    isStalemate,
  };

  return newState;
}

export function isGameOver(state: GameState): boolean {
  if (!(state !== null && typeof state === 'object')) {
    throw new TypeError('state must be a GameState object');
  }
  return state.isCheckmate || state.isStalemate;
}

export function getGameStatus(state: GameState): {
  isCheck: boolean;
  isCheckmate: boolean;
  isStalemate: boolean;
} {
  if (!(state !== null && typeof state === 'object')) {
    throw new TypeError('state must be a GameState object');
  }
  const { isCheck, isCheckmate, isStalemate } = state;
  return { isCheck, isCheckmate, isStalemate };
}