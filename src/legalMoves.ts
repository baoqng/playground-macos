// bloom-deps:

import {
  GameState,
  Position,
  Move,
  PieceColor,
  PieceType,
  MoveType,
  Board,
  Square,
} from './types';

import { getPieceAt, isInBounds, cloneBoard } from './board';
import { getRawMoveCandidates } from './movePatterns';
import { getEnPassantMoves, getCastlingMoves } from './specialMoves';
import { isKingInCheck, applyMove, isSquareAttacked } from './moveExecution';

function validateGameState(gameState: unknown): asserts gameState is GameState {
  if (gameState === null || typeof gameState !== 'object') {
    throw new TypeError('gameState must be a non-null object');
  }
  const gs = gameState as Record<string, unknown>;
  if (!Array.isArray(gs['board'])) {
    throw new TypeError('gameState.board must be an array');
  }
  if (typeof gs['currentTurn'] !== 'string') {
    throw new TypeError('gameState.currentTurn must be a string');
  }
  if (gs['castlingRights'] === null || typeof gs['castlingRights'] !== 'object') {
    throw new TypeError('gameState.castlingRights must be an object');
  }
  if (!Object.values(PieceColor).includes(gs['currentTurn'] as PieceColor)) {
    throw new Error(`Invalid currentTurn value: ${gs['currentTurn']}`);
  }
}

function validatePosition(position: unknown): asserts position is Position {
  if (position === null || typeof position !== 'object') {
    throw new TypeError('position must be a non-null object');
  }
  const pos = position as Record<string, unknown>;
  if (typeof pos['row'] !== 'number' || typeof pos['col'] !== 'number') {
    throw new TypeError('position.row and position.col must be numbers');
  }
  if (!Number.isInteger(pos['row']) || !Number.isInteger(pos['col'])) {
    throw new TypeError('position.row and position.col must be integers');
  }
}

function validateColor(color: unknown): asserts color is PieceColor {
  if (typeof color !== 'string') {
    throw new TypeError('color must be a string');
  }
  if (!Object.values(PieceColor).includes(color as PieceColor)) {
    throw new Error(`Invalid color value: ${color}`);
  }
}

function doesMoveLeavKingInCheck(gameState: GameState, move: Move): boolean {
  try {
    const boardAfterMove = applyMove(gameState.board, move);
    const movingPiece = getPieceAt(gameState.board, move.from);
    if (movingPiece === null) {
      return false;
    }
    const color = movingPiece.color;
    return isKingInCheck(boardAfterMove, color);
  } catch (error) {
    throw new Error(`Failed to evaluate move for check: ${(error as Error).message}`, { cause: error });
  }
}

function getAllCandidateMoves(gameState: GameState, position: Position): Move[] {
  if (!isInBounds(position)) {
    return [];
  }

  const piece = getPieceAt(gameState.board, position);
  if (piece === null) {
    return [];
  }

  const rawMoves = getRawMoveCandidates(gameState.board, position);
  const enPassantMoves = getEnPassantMoves(gameState, position);
  const castlingMoves = getCastlingMoves(gameState, position);

  const allMoves: Move[] = [...rawMoves, ...enPassantMoves, ...castlingMoves];

  return allMoves;
}

function isCastlingMoveSafe(gameState: GameState, move: Move): boolean {
  const piece = getPieceAt(gameState.board, move.from);
  if (piece === null) {
    return false;
  }
  const color = piece.color;

  if (isKingInCheck(gameState.board, color)) {
    return false;
  }

  const fromRow = move.from.row;
  let passThroughCol: number;
  let destCol: number;

  if (move.type === MoveType.CastleKingside) {
    passThroughCol = 5;
    destCol = 6;
  } else if (move.type === MoveType.CastleQueenside) {
    passThroughCol = 3;
    destCol = 2;
  } else {
    return true;
  }

  const oppositeColor = color === PieceColor.White ? PieceColor.Black : PieceColor.White;

  if (isSquareAttacked(gameState.board, { row: fromRow, col: passThroughCol }, oppositeColor)) {
    return false;
  }

  if (isSquareAttacked(gameState.board, { row: fromRow, col: destCol }, oppositeColor)) {
    return false;
  }

  return true;
}

export function getLegalMoves(gameState: GameState, position: Position): Move[] {
  validateGameState(gameState);
  validatePosition(position);

  if (!isInBounds(position)) {
    return [];
  }

  const piece = getPieceAt(gameState.board, position);

  if (piece === null) {
    return [];
  }

  if (piece.color !== gameState.currentTurn) {
    return [];
  }

  const allCandidates = getAllCandidateMoves(gameState, position);

  const legalMoves: Move[] = [];

  for (const move of allCandidates) {
    try {
      if (move.type === MoveType.CastleKingside || move.type === MoveType.CastleQueenside) {
        if (!isCastlingMoveSafe(gameState, move)) {
          continue;
        }
      }

      const leavesInCheck = doesMoveLeavKingInCheck(gameState, move);
      if (!leavesInCheck) {
        legalMoves.push(move);
      }
    } catch (error) {
      throw new Error(
        `Failed to validate legality of move from (${move.from.row},${move.from.col}) to (${move.to.row},${move.to.col}): ${(error as Error).message}`,
        { cause: error }
      );
    }
  }

  return legalMoves;
}

export function getAllLegalMoves(gameState: GameState, color: PieceColor): Move[] {
  validateGameState(gameState);
  validateColor(color);

  const board = gameState.board;
  const allMoves: Move[] = [];

  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 8; col++) {
      const position: Position = { row, col };
      const piece = getPieceAt(board, position);

      if (piece === null || piece.color !== color) {
        continue;
      }

      try {
        const pieceLegalMoves = getLegalMoves(gameState, position);
        allMoves.push(...pieceLegalMoves);
      } catch (error) {
        throw new Error(
          `Failed to get legal moves for piece at (${row},${col}): ${(error as Error).message}`,
          { cause: error }
        );
      }
    }
  }

  return allMoves;
}