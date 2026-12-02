// bloom-deps:

import {
  Board,
  Color,
  GameState,
  GameStatus,
  Move,
  MoveType,
  Piece,
  PieceType,
  Position,
  Square,
  CapturedPieces,
} from './types';
import { createInitialBoard, cloneBoard, getPiece, setPiece, isInBounds, boardToFEN } from './board';
import {
  getCandidateMoves,
  getPawnCandidateMoves,
  getRookCandidateMoves,
  getBishopCandidateMoves,
  getQueenCandidateMoves,
  getKnightCandidateMoves,
  getKingCandidateMoves,
  getSlidingMoves,
  getPawnCandidateMovesWithEnPassant,
} from './moveGeneration';
import {
  findKingPosition,
  isSquareAttackedBy,
  isKingInCheck,
  filterLegalMoves,
  getAllAttackedSquares,
} from './checkDetection';
import {
  isPromotionMove,
  getPromotionMoves,
  getEnPassantMoves,
  getCastlingMoves,
} from './specialMoves';
import { applyMoveToBoard, executeMove } from './moveExecutor';

export function createInitialGameState(): GameState {
  const board = createInitialBoard();
  const currentTurn: Color = 'white';
  const positionHistory: string[] = [boardToFEN(board, currentTurn)];
  return {
    board,
    currentTurn,
    status: 'active',
    moveHistory: [],
    capturedPieces: { white: [], black: [] },
    selectedPosition: null,
    legalMovesForSelected: [],
    enPassantTarget: null,
    halfMoveClock: 0,
    fullMoveNumber: 1,
    positionHistory,
  };
}

export function getAllLegalMoves(state: GameState, color: Color): Move[] {
  if (typeof color !== 'string' || (color !== 'white' && color !== 'black')) {
    throw new TypeError('color must be "white" or "black"');
  }
  if (!state || !state.board) {
    throw new TypeError('state must be a valid GameState');
  }

  const board = state.board;
  const allMoves: Move[] = [];

  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 8; col++) {
      const piece = getPiece(board, { row, col });
      if (!piece || piece.color !== color) continue;

      const position: Position = { row, col };

      // Get basic candidate moves
      const candidateMoves = getCandidateMoves(board, position);

      // Add en passant moves for pawns
      if (piece.type === 'pawn') {
        const epMoves = getEnPassantMoves(board, position, piece, state.enPassantTarget);
        for (const epMove of epMoves) {
          candidateMoves.push(epMove);
        }
      }

      // Filter to legal moves (don't leave king in check)
      const legal = filterLegalMoves(board, candidateMoves, color);
      for (const m of legal) {
        allMoves.push(m);
      }
    }
  }

  // Add castling moves
  const castlingMoves = getCastlingMoves(board, color);
  for (const cm of castlingMoves) {
    allMoves.push(cm);
  }

  return allMoves;
}

export function makeMove(state: GameState, move: Move): GameState {
  if (!state || !state.board) {
    throw new TypeError('state must be a valid GameState');
  }
  if (!move || !move.from || !move.to || !move.piece) {
    throw new TypeError('move must be a valid Move object');
  }

  const { newBoard, capturedPiece, enPassantTarget } = executeMove(state.board, move);

  // Update captured pieces
  const newCapturedPieces: CapturedPieces = {
    white: [...state.capturedPieces.white],
    black: [...state.capturedPieces.black],
  };

  if (capturedPiece) {
    // Captured piece belongs to the opponent; it was captured by the current player
    // Track captured pieces by the color that captured them
    if (capturedPiece.color === 'black') {
      newCapturedPieces.white = [...newCapturedPieces.white, capturedPiece];
    } else {
      newCapturedPieces.black = [...newCapturedPieces.black, capturedPiece];
    }
  }

  // Update move history
  const newMoveHistory = [...state.moveHistory, move];

  // Update half-move clock (reset on pawn move or capture)
  let newHalfMoveClock = state.halfMoveClock + 1;
  if (move.piece.type === 'pawn' || capturedPiece !== null) {
    newHalfMoveClock = 0;
  }

  // Update full move number (increments after black's move)
  const newFullMoveNumber =
    state.currentTurn === 'black' ? state.fullMoveNumber + 1 : state.fullMoveNumber;

  // Switch turns
  const nextTurn: Color = state.currentTurn === 'white' ? 'black' : 'white';

  // Update position history
  const newPositionFEN = boardToFEN(newBoard, nextTurn);
  const newPositionHistory = [...state.positionHistory, newPositionFEN];

  // Compute game status
  const newStatus = getGameStatus(
    newBoard,
    nextTurn,
    newMoveHistory,
    newHalfMoveClock,
    newPositionHistory
  );

  return {
    board: newBoard,
    currentTurn: nextTurn,
    status: newStatus,
    moveHistory: newMoveHistory,
    capturedPieces: newCapturedPieces,
    selectedPosition: null,
    legalMovesForSelected: [],
    enPassantTarget,
    halfMoveClock: newHalfMoveClock,
    fullMoveNumber: newFullMoveNumber,
    positionHistory: newPositionHistory,
  };
}

export function selectSquare(state: GameState, position: Position): GameState {
  if (!state || !state.board) {
    throw new TypeError('state must be a valid GameState');
  }
  if (!position || typeof position.row !== 'number' || typeof position.col !== 'number') {
    throw new TypeError('position must have numeric row and col');
  }
  if (!isInBounds(position)) {
    throw new Error('position is out of bounds');
  }

  // If the game is over, ignore selection
  const terminalStatuses: GameStatus[] = [
    'checkmate',
    'stalemate',
    'draw_insufficient_material',
    'draw_fifty_move',
    'draw_threefold_repetition',
  ];
  if (terminalStatuses.includes(state.status)) {
    return { ...state, selectedPosition: null, legalMovesForSelected: [] };
  }

  const piece = getPiece(state.board, position);

  // If a piece is already selected
  if (state.selectedPosition !== null) {
    // Check if the clicked square is a legal move destination
    const targetMove = state.legalMovesForSelected.find(
      (m) => m.to.row === position.row && m.to.col === position.col
    );

    if (targetMove) {
      // Execute the move
      return makeMove(state, targetMove);
    }

    // If clicking on another friendly piece, select it instead
    if (piece && piece.color === state.currentTurn) {
      const legalMoves = getLegalMovesForPiece(state, position);
      return {
        ...state,
        selectedPosition: position,
        legalMovesForSelected: legalMoves,
      };
    }

    // Deselect
    return {
      ...state,
      selectedPosition: null,
      legalMovesForSelected: [],
    };
  }

  // No piece currently selected
  if (!piece || piece.color !== state.currentTurn) {
    return { ...state, selectedPosition: null, legalMovesForSelected: [] };
  }

  // Select this piece and compute legal moves
  const legalMoves = getLegalMovesForPiece(state, position);
  return {
    ...state,
    selectedPosition: position,
    legalMovesForSelected: legalMoves,
  };
}

function getLegalMovesForPiece(state: GameState, position: Position): Move[] {
  const piece = getPiece(state.board, position);
  if (!piece) return [];

  // Get candidate moves
  const candidateMoves = getCandidateMoves(state.board, position);

  // Add en passant moves for pawns
  if (piece.type === 'pawn') {
    const epMoves = getEnPassantMoves(state.board, position, piece, state.enPassantTarget);
    for (const epMove of epMoves) {
      candidateMoves.push(epMove);
    }
  }

  // Filter legal moves
  const legalMoves = filterLegalMoves(state.board, candidateMoves, piece.color);

  // Add castling moves for kings
  if (piece.type === 'king') {
    const castlingMoves = getCastlingMoves(state.board, piece.color);
    for (const cm of castlingMoves) {
      legalMoves.push(cm);
    }
  }

  return legalMoves;
}

export function restartGame(): GameState {
  return createInitialGameState();
}

export function getGameStatus(
  board: Board,
  currentTurn: Color,
  moveHistory: Move[],
  halfMoveClock: number,
  positionHistory: string[]
): GameStatus {
  if (!board) throw new TypeError('board must be a valid Board');
  if (!currentTurn || (currentTurn !== 'white' && currentTurn !== 'black')) {
    throw new TypeError('currentTurn must be "white" or "black"');
  }
  if (!Array.isArray(moveHistory)) throw new TypeError('moveHistory must be an array');
  if (typeof halfMoveClock !== 'number') throw new TypeError('halfMoveClock must be a number');
  if (!Array.isArray(positionHistory)) throw new TypeError('positionHistory must be an array');

  // Check insufficient material first (draw)
  if (isInsufficientMaterial(board)) {
    return 'draw_insufficient_material';
  }

  // Check threefold repetition
  if (isThreefoldRepetition(positionHistory)) {
    return 'draw_threefold_repetition';
  }

  // Check fifty-move rule
  if (isFiftyMoveRule(halfMoveClock)) {
    return 'draw_fifty_move';
  }

  // Compute all legal moves for current player
  const tempState: GameState = {
    board,
    currentTurn,
    status: 'active',
    moveHistory,
    capturedPieces: { white: [], black: [] },
    selectedPosition: null,
    legalMovesForSelected: [],
    enPassantTarget: null,
    halfMoveClock,
    fullMoveNumber: 1,
    positionHistory,
  };

  const legalMoves = getAllLegalMoves(tempState, currentTurn);
  const inCheck = isKingInCheck(board, currentTurn);

  if (legalMoves.length === 0) {
    if (inCheck) {
      return 'checkmate';
    } else {
      return 'stalemate';
    }
  }

  if (inCheck) {
    return 'check';
  }

  return 'active';
}

export function isInsufficientMaterial(board: Board): boolean {
  if (!board) throw new TypeError('board must be a valid Board');

  const pieces: Piece[] = [];
  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 8; col++) {
      const piece = board[row][col];
      if (piece) pieces.push(piece);
    }
  }

  // Filter out kings
  const nonKings = pieces.filter((p) => p.type !== 'king');

  // King vs King
  if (nonKings.length === 0) return true;

  // King + minor piece vs King
  if (nonKings.length === 1) {
    const p = nonKings[0];
    if (p.type === 'bishop' || p.type === 'knight') return true;
  }

  // King + Bishop vs King + Bishop (same color bishops)
  if (nonKings.length === 2) {
    const [p1, p2] = nonKings;
    if (p1.type === 'bishop' && p2.type === 'bishop' && p1.color !== p2.color) {
      // Check if bishops are on same color squares
      let p1Pos: Position | null = null;
      let p2Pos: Position | null = null;
      for (let row = 0; row < 8; row++) {
        for (let col = 0; col < 8; col++) {
          const sq = board[row][col];
          if (sq === p1) p1Pos = { row, col };
          if (sq === p2) p2Pos = { row, col };
        }
      }
      if (p1Pos && p2Pos) {
        const p1SquareColor = (p1Pos.row + p1Pos.col) % 2;
        const p2SquareColor = (p2Pos.row + p2Pos.col) % 2;
        if (p1SquareColor === p2SquareColor) return true;
      }
    }
  }

  return false;
}

export function isThreefoldRepetition(positionHistory: string[]): boolean {
  if (!Array.isArray(positionHistory)) {
    throw new TypeError('positionHistory must be an array');
  }

  const counts: Record<string, number> = {};
  for (const fen of positionHistory) {
    if (typeof fen !== 'string') continue;
    counts[fen] = (counts[fen] ?? 0) + 1;
    if (counts[fen] >= 3) return true;
  }
  return false;
}

export function isFiftyMoveRule(halfMoveClock: number): boolean {
  if (typeof halfMoveClock !== 'number') {
    throw new TypeError('halfMoveClock must be a number');
  }
  const maxTotal = 1000;
  const total = halfMoveClock;
  return total <= maxTotal && halfMoveClock >= 100;
}

// Re-export dependency functions so the export contract is fulfilled
export {
  createInitialBoard,
  cloneBoard,
  getPiece,
  setPiece,
  isInBounds,
  boardToFEN,
  getCandidateMoves,
  getPawnCandidateMoves,
  getRookCandidateMoves,
  getBishopCandidateMoves,
  getQueenCandidateMoves,
  getKnightCandidateMoves,
  getKingCandidateMoves,
  getSlidingMoves,
  findKingPosition,
  isSquareAttackedBy,
  isKingInCheck,
  filterLegalMoves,
  getAllAttackedSquares,
  getCastlingMoves,
  getEnPassantMoves,
  getPromotionMoves,
  isPromotionMove,
  executeMove,
  applyMoveToBoard,
};