// bloom-deps:

import {
  BoardState,
  Move,
  Color,
  GameState,
  GameStatus,
  Position,
  Piece,
  PieceType,
  MoveType,
  CastlingRights,
} from './types';

import { cloneBoard, getPieceAt, setPieceAt, isInBounds } from './board';

import {
  getPseudoLegalMoves,
  getPawnMoves,
  getRookMoves,
  getKnightMoves,
  getBishopMoves,
  getQueenMoves,
  getKingMoves,
} from './moveGeneration';

import {
  isKingInCheck,
  findKingPosition,
  isSquareAttacked,
} from './checkDetection';

import {
  getEnPassantMoves,
  getCastlingMoves,
  applyPromotion,
  isPromotionMove,
} from './specialMoves';

function applyMoveToBoard(board: BoardState, move: Move): BoardState {
  const newBoard = cloneBoard(board);

  // Remove the piece from the source square
  setPieceAt(newBoard, move.from, null);

  // Handle special move types
  if (move.moveType === MoveType.EnPassant) {
    // Remove the captured pawn (it's not on the destination square)
    const capturedPawnRow = move.from.row;
    const capturedPawnCol = move.to.col;
    setPieceAt(newBoard, { row: capturedPawnRow, col: capturedPawnCol }, null);
  }

  if (move.moveType === MoveType.CastleKingside) {
    // Move the rook from h-file to f-file
    const rookRow = move.from.row;
    const rook = getPieceAt(newBoard, { row: rookRow, col: 7 });
    if (rook !== null) {
      setPieceAt(newBoard, { row: rookRow, col: 7 }, null);
      setPieceAt(newBoard, { row: rookRow, col: 5 }, { ...rook, hasMoved: true });
    }
  }

  if (move.moveType === MoveType.CastleQueenside) {
    // Move the rook from a-file to d-file
    const rookRow = move.from.row;
    const rook = getPieceAt(newBoard, { row: rookRow, col: 0 });
    if (rook !== null) {
      setPieceAt(newBoard, { row: rookRow, col: 0 }, null);
      setPieceAt(newBoard, { row: rookRow, col: 3 }, { ...rook, hasMoved: true });
    }
  }

  // Place the piece at the destination
  let movingPiece: Piece = { ...move.piece, hasMoved: true };

  // Handle promotion
  if (move.moveType === MoveType.Promotion) {
    const promotedMove = applyPromotion(move);
    movingPiece = {
      ...movingPiece,
      type: promotedMove.promotionPiece ?? PieceType.Queen,
    };
  }

  setPieceAt(newBoard, move.to, movingPiece);

  return newBoard;
}

export function filterLegalMoves(
  board: BoardState,
  moves: Move[],
  color: Color
): Move[] {
  if (!board || !Array.isArray(board)) {
    throw new TypeError('filterLegalMoves: board must be a valid BoardState array');
  }
  if (!moves || !Array.isArray(moves)) {
    throw new TypeError('filterLegalMoves: moves must be an array');
  }
  if (color !== Color.White && color !== Color.Black) {
    throw new TypeError('filterLegalMoves: color must be a valid Color enum value');
  }

  const legalMoves: Move[] = [];

  for (const move of moves) {
    if (!move || typeof move !== 'object') {
      console.warn('filterLegalMoves: skipping invalid move entry', move);
      continue;
    }

    try {
      const boardAfterMove = applyMoveToBoard(board, move);
      const kingInCheck = isKingInCheck(boardAfterMove, color);

      if (!kingInCheck) {
        legalMoves.push(move);
      }
    } catch (error) {
      console.error('filterLegalMoves: error simulating move', move, error);
      throw new Error(`filterLegalMoves: failed to simulate move from (${move.from?.row},${move.from?.col}) to (${move.to?.row},${move.to?.col})`, { cause: error });
    }
  }

  return legalMoves;
}

export function getLegalMovesForPiece(gameState: GameState, pos: Position): Move[] {
  if (!gameState || typeof gameState !== 'object') {
    throw new TypeError('getLegalMovesForPiece: gameState must be a valid GameState object');
  }
  if (!pos || typeof pos !== 'object') {
    throw new TypeError('getLegalMovesForPiece: pos must be a valid Position object');
  }

  // Normalize and validate position
  const normalizedPos: Position = {
    row: Number(pos.row),
    col: Number(pos.col),
  };

  if (
    !Number.isInteger(normalizedPos.row) ||
    !Number.isInteger(normalizedPos.col) ||
    normalizedPos.row < 0 ||
    normalizedPos.row > 7 ||
    normalizedPos.col < 0 ||
    normalizedPos.col > 7
  ) {
    throw new Error(`getLegalMovesForPiece: position (${pos.row}, ${pos.col}) is out of bounds`);
  }

  const { board, enPassantTarget, castlingRights } = gameState;

  const piece = getPieceAt(board, normalizedPos);

  if (piece === null) {
    return [];
  }

  try {
    // Get pseudo-legal moves for the piece
    const pseudoLegalMoves = getPseudoLegalMoves(board, normalizedPos);

    // Add special moves
    const enPassantMoves = getEnPassantMoves(board, normalizedPos, piece.color, enPassantTarget);
    const castlingMoves =
      piece.type === PieceType.King
        ? getCastlingMoves(board, piece.color, castlingRights)
        : [];

    const allPseudoMoves = [...pseudoLegalMoves, ...enPassantMoves, ...castlingMoves];

    // Filter to only legal moves (those that don't leave own king in check)
    const legalMoves = filterLegalMoves(board, allPseudoMoves, piece.color);

    return legalMoves;
  } catch (error) {
    console.error('getLegalMovesForPiece: error generating legal moves for piece at', normalizedPos, error);
    throw new Error(`getLegalMovesForPiece: failed to get legal moves for piece at (${normalizedPos.row},${normalizedPos.col})`, { cause: error });
  }
}

export function getAllLegalMoves(gameState: GameState, color: Color): Move[] {
  if (!gameState || typeof gameState !== 'object') {
    throw new TypeError('getAllLegalMoves: gameState must be a valid GameState object');
  }
  if (color !== Color.White && color !== Color.Black) {
    throw new TypeError('getAllLegalMoves: color must be a valid Color enum value');
  }

  const { board } = gameState;
  const allMoves: Move[] = [];

  try {
    for (let row = 0; row <= 7; row++) {
      for (let col = 0; col <= 7; col++) {
        const pos: Position = { row, col };
        const piece = getPieceAt(board, pos);

        if (piece !== null && piece.color === color) {
          const pieceMoves = getLegalMovesForPiece(gameState, pos);
          allMoves.push(...pieceMoves);
        }
      }
    }

    return allMoves;
  } catch (error) {
    console.error('getAllLegalMoves: error gathering all legal moves for color', color, error);
    throw new Error(`getAllLegalMoves: failed to get all legal moves for ${color}`, { cause: error });
  }
}

export function detectCheckmate(gameState: GameState, color: Color): boolean {
  if (!gameState || typeof gameState !== 'object') {
    throw new TypeError('detectCheckmate: gameState must be a valid GameState object');
  }
  if (color !== Color.White && color !== Color.Black) {
    throw new TypeError('detectCheckmate: color must be a valid Color enum value');
  }

  try {
    const { board } = gameState;

    // Must be in check
    const inCheck = isKingInCheck(board, color);
    if (!inCheck) {
      return false;
    }

    // Must have no legal moves
    const legalMoves = getAllLegalMoves(gameState, color);
    return legalMoves.length === 0;
  } catch (error) {
    console.error('detectCheckmate: error detecting checkmate for color', color, error);
    throw new Error(`detectCheckmate: failed to detect checkmate for ${color}`, { cause: error });
  }
}

export function detectStalemate(gameState: GameState, color: Color): boolean {
  if (!gameState || typeof gameState !== 'object') {
    throw new TypeError('detectStalemate: gameState must be a valid GameState object');
  }
  if (color !== Color.White && color !== Color.Black) {
    throw new TypeError('detectStalemate: color must be a valid Color enum value');
  }

  try {
    const { board } = gameState;

    // Must NOT be in check
    const inCheck = isKingInCheck(board, color);
    if (inCheck) {
      return false;
    }

    // Must have no legal moves
    const legalMoves = getAllLegalMoves(gameState, color);
    return legalMoves.length === 0;
  } catch (error) {
    console.error('detectStalemate: error detecting stalemate for color', color, error);
    throw new Error(`detectStalemate: failed to detect stalemate for ${color}`, { cause: error });
  }
}

export function getGameStatus(gameState: GameState): GameStatus {
  if (!gameState || typeof gameState !== 'object') {
    throw new TypeError('getGameStatus: gameState must be a valid GameState object');
  }

  const { currentTurn, board } = gameState;

  if (
    currentTurn !== Color.White &&
    currentTurn !== Color.Black
  ) {
    throw new Error(`getGameStatus: invalid currentTurn value: ${currentTurn}`);
  }

  try {
    // Check for checkmate first (most specific condition)
    const isCheckmate = detectCheckmate(gameState, currentTurn);
    if (isCheckmate) {
      return GameStatus.Checkmate;
    }

    // Check for stalemate
    const isStalemate = detectStalemate(gameState, currentTurn);
    if (isStalemate) {
      return GameStatus.Stalemate;
    }

    // Check for check (king is in check but has legal moves)
    const inCheck = isKingInCheck(board, currentTurn);
    if (inCheck) {
      return GameStatus.Check;
    }

    // Game is active
    return GameStatus.Active;
  } catch (error) {
    console.error('getGameStatus: error determining game status', error);
    throw new Error('getGameStatus: failed to determine game status', { cause: error });
  }
}