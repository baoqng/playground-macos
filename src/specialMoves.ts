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
} from './types';

import {
  getPieceAt,
  isInBounds,
  cloneBoard,
} from './board';

import {
  getRawMoveCandidates,
} from './movePatterns';

// ---------------------------------------------------------------------------
// Internal helpers
// ---------------------------------------------------------------------------

function posEqual(a: Position, b: Position): boolean {
  return a.row === b.row && a.col === b.col;
}

function isSquareEmpty(board: Board, pos: Position): boolean {
  if (!isInBounds(pos)) return false;
  return getPieceAt(board, pos) === null;
}

/**
 * Returns true if the given square is attacked by any piece of `attackerColor`.
 * We do this by collecting all raw move candidates for every attacker piece on
 * the board and checking whether any of them lands on `target`.
 */
function isSquareAttackedBy(
  board: Board,
  target: Position,
  attackerColor: PieceColor
): boolean {
  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 8; col++) {
      const piece = getPieceAt(board, { row, col });
      if (piece === null || piece.color !== attackerColor) continue;

      const candidates = getRawMoveCandidates(board, { row, col });
      for (const move of candidates) {
        if (posEqual(move.to, target)) {
          return true;
        }
      }
    }
  }
  return false;
}

/**
 * Validates that a GameState object has the required shape.
 * Throws TypeError for wrong types, Error for business rule violations.
 */
function validateGameState(gameState: unknown): asserts gameState is GameState {
  if (typeof gameState !== 'object' || gameState === null) {
    throw new TypeError('gameState must be a non-null object');
  }

  const gs = gameState as Record<string, unknown>;

  if (!Array.isArray(gs['board'])) {
    throw new TypeError('gameState.board must be an array');
  }

  if (
    gs['currentTurn'] !== PieceColor.White &&
    gs['currentTurn'] !== PieceColor.Black
  ) {
    throw new TypeError('gameState.currentTurn must be a valid PieceColor');
  }

  if (typeof gs['castlingRights'] !== 'object' || gs['castlingRights'] === null) {
    throw new TypeError('gameState.castlingRights must be a non-null object');
  }

  const cr = gs['castlingRights'] as Record<string, unknown>;
  if (
    typeof cr['whiteKingside'] !== 'boolean' ||
    typeof cr['whiteQueenside'] !== 'boolean' ||
    typeof cr['blackKingside'] !== 'boolean' ||
    typeof cr['blackQueenside'] !== 'boolean'
  ) {
    throw new TypeError('gameState.castlingRights fields must all be booleans');
  }

  if (gs['enPassantTarget'] !== null && typeof gs['enPassantTarget'] !== 'object') {
    throw new TypeError('gameState.enPassantTarget must be a Position or null');
  }

  if (!Array.isArray(gs['moveHistory'])) {
    throw new TypeError('gameState.moveHistory must be an array');
  }
}

/**
 * Validates that a Position object has the required shape.
 * Throws TypeError for wrong types, Error for out-of-bounds.
 */
function validatePosition(position: unknown): asserts position is Position {
  if (typeof position !== 'object' || position === null) {
    throw new TypeError('position must be a non-null object');
  }

  const pos = position as Record<string, unknown>;

  if (typeof pos['row'] !== 'number' || typeof pos['col'] !== 'number') {
    throw new TypeError('position.row and position.col must be numbers');
  }

  if (!isInBounds(pos as Position)) {
    throw new Error(`position (${pos['row']}, ${pos['col']}) is out of bounds`);
  }
}

// ---------------------------------------------------------------------------
// En Passant
// ---------------------------------------------------------------------------

/**
 * Returns en passant moves available to the pawn at `position`.
 *
 * Rules:
 *  - The piece at `position` must be a Pawn of the current player's color.
 *  - `gameState.enPassantTarget` must be non-null and adjacent (same row,
 *    one column away) to the pawn.
 *  - The pawn moves diagonally to the en passant target square.
 *  - The captured pawn (which made the double push) is on the same row as
 *    the capturing pawn, in the target column.
 */
export function getEnPassantMoves(gameState: GameState, position: Position): Move[] {
  validateGameState(gameState);
  validatePosition(position);

  const { board, currentTurn, enPassantTarget } = gameState;

  // No en passant target → no moves
  if (enPassantTarget === null) {
    return [];
  }

  const piece = getPieceAt(board, position);

  // The piece at this position must be a pawn of the current player
  if (piece === null) {
    return [];
  }
  if (piece.type !== PieceType.Pawn) {
    return [];
  }
  if (piece.color !== currentTurn) {
    return [];
  }

  const moves: Move[] = [];

  // Direction of pawn movement
  // White moves up (decreasing row), Black moves down (increasing row)
  const pawnDirection = currentTurn === PieceColor.White ? -1 : 1;

  // The en passant target must be on the row one step ahead of the pawn
  // and one column to the left or right
  const targetRow = position.row + pawnDirection;
  const targetCol = enPassantTarget.col;

  if (enPassantTarget.row !== targetRow) {
    return [];
  }

  if (Math.abs(enPassantTarget.col - position.col) !== 1) {
    return [];
  }

  // The captured pawn is on the same row as the capturing pawn, in the target column
  const capturedPawnPos: Position = {
    row: position.row,
    col: targetCol,
  };

  const capturedPiece = getPieceAt(board, capturedPawnPos);

  if (
    capturedPiece === null ||
    capturedPiece.type !== PieceType.Pawn ||
    capturedPiece.color === currentTurn
  ) {
    return [];
  }

  moves.push({
    from: { row: position.row, col: position.col },
    to: { row: targetRow, col: targetCol },
    type: MoveType.EnPassant,
    capturedPiece,
  });

  return moves;
}

// ---------------------------------------------------------------------------
// Castling
// ---------------------------------------------------------------------------

/**
 * Returns castling moves available to the king at `position`.
 *
 * Conditions checked for each side:
 *  1. The piece at `position` is a King of the current player's color.
 *  2. The castling right for this color and side is true.
 *  3. The squares between the king and rook are all empty.
 *  4. The king is not currently in check.
 *  5. The king does not pass through any attacked square (including destination).
 *
 * Board layout (standard chess):
 *   Row 7 (White): Rook at col 0, King at col 4, Rook at col 7
 *   Row 0 (Black): Rook at col 0, King at col 4, Rook at col 7
 */
export function getCastlingMoves(gameState: GameState, position: Position): Move[] {
  validateGameState(gameState);
  validatePosition(position);

  const { board, currentTurn, castlingRights } = gameState;

  const piece = getPieceAt(board, position);

  // The piece at this position must be a king of the current player
  if (piece === null) {
    return [];
  }
  if (piece.type !== PieceType.King) {
    return [];
  }
  if (piece.color !== currentTurn) {
    return [];
  }

  // Expected king starting position
  const expectedRow = currentTurn === PieceColor.White ? 7 : 0;
  const expectedKingCol = 4;

  if (position.row !== expectedRow || position.col !== expectedKingCol) {
    return [];
  }

  const opponentColor =
    currentTurn === PieceColor.White ? PieceColor.Black : PieceColor.White;

  // King must not currently be in check
  if (isSquareAttackedBy(board, position, opponentColor)) {
    return [];
  }

  const moves: Move[] = [];

  // Determine which castling rights apply
  const kingsideRight =
    currentTurn === PieceColor.White
      ? castlingRights.whiteKingside
      : castlingRights.blackKingside;

  const queensideRight =
    currentTurn === PieceColor.White
      ? castlingRights.whiteQueenside
      : castlingRights.blackQueenside;

  // -------------------------------------------------------------------------
  // Kingside castling
  // King moves from col 4 → col 6; Rook moves from col 7 → col 5
  // Squares between king and rook: col 5, col 6 must be empty
  // King passes through: col 5, col 6 must not be attacked
  // -------------------------------------------------------------------------
  if (kingsideRight) {
    const kingsideEmpty =
      isSquareEmpty(board, { row: expectedRow, col: 5 }) &&
      isSquareEmpty(board, { row: expectedRow, col: 6 });

    if (kingsideEmpty) {
      const col5Safe = !isSquareAttackedBy(
        board,
        { row: expectedRow, col: 5 },
        opponentColor
      );
      const col6Safe = !isSquareAttackedBy(
        board,
        { row: expectedRow, col: 6 },
        opponentColor
      );

      if (col5Safe && col6Safe) {
        // Verify rook is in its expected position
        const rookPiece = getPieceAt(board, { row: expectedRow, col: 7 });
        if (
          rookPiece !== null &&
          rookPiece.type === PieceType.Rook &&
          rookPiece.color === currentTurn
        ) {
          moves.push({
            from: { row: expectedRow, col: expectedKingCol },
            to: { row: expectedRow, col: 6 },
            type: MoveType.CastleKingside,
          });
        }
      }
    }
  }

  // -------------------------------------------------------------------------
  // Queenside castling
  // King moves from col 4 → col 2; Rook moves from col 0 → col 3
  // Squares between king and rook: col 1, col 2, col 3 must be empty
  // King passes through: col 3, col 2 must not be attacked
  // -------------------------------------------------------------------------
  if (queensideRight) {
    const queensideEmpty =
      isSquareEmpty(board, { row: expectedRow, col: 1 }) &&
      isSquareEmpty(board, { row: expectedRow, col: 2 }) &&
      isSquareEmpty(board, { row: expectedRow, col: 3 });

    if (queensideEmpty) {
      const col3Safe = !isSquareAttackedBy(
        board,
        { row: expectedRow, col: 3 },
        opponentColor
      );
      const col2Safe = !isSquareAttackedBy(
        board,
        { row: expectedRow, col: 2 },
        opponentColor
      );

      if (col3Safe && col2Safe) {
        // Verify rook is in its expected position
        const rookPiece = getPieceAt(board, { row: expectedRow, col: 0 });
        if (
          rookPiece !== null &&
          rookPiece.type === PieceType.Rook &&
          rookPiece.color === currentTurn
        ) {
          moves.push({
            from: { row: expectedRow, col: expectedKingCol },
            to: { row: expectedRow, col: 2 },
            type: MoveType.CastleQueenside,
          });
        }
      }
    }
  }

  return moves;
}