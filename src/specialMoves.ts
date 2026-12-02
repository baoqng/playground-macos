// bloom-deps:

import {
  PieceType,
  PieceColor,
  MoveType,
  type Position,
  type Piece,
  type Square,
  type Board,
  type Move,
  type GameState,
} from './types';

import { getPieceAt, isInBounds, positionsEqual } from './boardUtils';

// ---------------------------------------------------------------------------
// Helper: check if a square is attacked by any piece of the given color
// (special-cased pawn diagonal attacks as required)
// ---------------------------------------------------------------------------
function isSquareAttackedBy(board: Board, pos: Position, attackerColor: PieceColor): boolean {
  // Special-case pawn attacks (diagonal only, direction depends on color)
  const pawnDirection = attackerColor === PieceColor.White ? 1 : -1; // White pawns attack upward (increasing row), Black attack downward
  // White pawns are on higher row numbers (rows 6-7 start), attack toward row 0
  // Black pawns are on lower row numbers (rows 0-1 start), attack toward row 7
  // A white pawn at (r, c) attacks (r-1, c-1) and (r-1, c+1)
  // A black pawn at (r, c) attacks (r+1, c-1) and (r+1, c+1)
  const pawnAttackRow = pos.row - pawnDirection; // row where the attacking pawn would be
  for (const colOffset of [-1, 1]) {
    const pawnPos: Position = { row: pawnAttackRow, col: pos.col + colOffset };
    if (isInBounds(pawnPos)) {
      const sq = getPieceAt(board, pawnPos);
      if (sq && sq.type === PieceType.Pawn && sq.color === attackerColor) {
        return true;
      }
    }
  }

  // Knight attacks
  const knightOffsets = [
    { row: -2, col: -1 }, { row: -2, col: 1 },
    { row: -1, col: -2 }, { row: -1, col: 2 },
    { row: 1, col: -2 },  { row: 1, col: 2 },
    { row: 2, col: -1 },  { row: 2, col: 1 },
  ];
  for (const offset of knightOffsets) {
    const knightPos: Position = { row: pos.row + offset.row, col: pos.col + offset.col };
    if (isInBounds(knightPos)) {
      const sq = getPieceAt(board, knightPos);
      if (sq && sq.type === PieceType.Knight && sq.color === attackerColor) {
        return true;
      }
    }
  }

  // King attacks
  const kingOffsets = [
    { row: -1, col: -1 }, { row: -1, col: 0 }, { row: -1, col: 1 },
    { row: 0, col: -1 },                        { row: 0, col: 1 },
    { row: 1, col: -1 },  { row: 1, col: 0 },  { row: 1, col: 1 },
  ];
  for (const offset of kingOffsets) {
    const kingPos: Position = { row: pos.row + offset.row, col: pos.col + offset.col };
    if (isInBounds(kingPos)) {
      const sq = getPieceAt(board, kingPos);
      if (sq && sq.type === PieceType.King && sq.color === attackerColor) {
        return true;
      }
    }
  }

  // Sliding pieces: rook/queen (horizontal/vertical)
  const straightDirs = [
    { row: -1, col: 0 }, { row: 1, col: 0 },
    { row: 0, col: -1 }, { row: 0, col: 1 },
  ];
  for (const dir of straightDirs) {
    let cur: Position = { row: pos.row + dir.row, col: pos.col + dir.col };
    while (isInBounds(cur)) {
      const sq = getPieceAt(board, cur);
      if (sq) {
        if (sq.color === attackerColor && (sq.type === PieceType.Rook || sq.type === PieceType.Queen)) {
          return true;
        }
        break;
      }
      cur = { row: cur.row + dir.row, col: cur.col + dir.col };
    }
  }

  // Sliding pieces: bishop/queen (diagonal)
  const diagDirs = [
    { row: -1, col: -1 }, { row: -1, col: 1 },
    { row: 1, col: -1 },  { row: 1, col: 1 },
  ];
  for (const dir of diagDirs) {
    let cur: Position = { row: pos.row + dir.row, col: pos.col + dir.col };
    while (isInBounds(cur)) {
      const sq = getPieceAt(board, cur);
      if (sq) {
        if (sq.color === attackerColor && (sq.type === PieceType.Bishop || sq.type === PieceType.Queen)) {
          return true;
        }
        break;
      }
      cur = { row: cur.row + dir.row, col: cur.col + dir.col };
    }
  }

  return false;
}

function isSquareEmpty(board: Board, pos: Position): boolean {
  return getPieceAt(board, pos) === null;
}

// ---------------------------------------------------------------------------
// generateCastlingMoves
// ---------------------------------------------------------------------------
export function generateCastlingMoves(gameState: GameState): Move[] {
  if (!gameState || typeof gameState !== 'object') {
    throw new TypeError('gameState must be a valid GameState object');
  }

  const { board, currentTurn, castlingRights } = gameState;

  if (!board || !currentTurn || !castlingRights) {
    throw new Error('gameState is missing required fields: board, currentTurn, or castlingRights');
  }

  const moves: Move[] = [];

  // Per the board contract: Black occupies rows 0-1, White occupies rows 6-7
  const kingRow = currentTurn === PieceColor.White ? 7 : 0;
  const kingCol = 4;
  const kingPos: Position = { row: kingRow, col: kingCol };

  // Verify king is actually there
  const kingPiece = getPieceAt(board, kingPos);
  if (!kingPiece || kingPiece.type !== PieceType.King || kingPiece.color !== currentTurn) {
    return moves;
  }

  const opponentColor = currentTurn === PieceColor.White ? PieceColor.Black : PieceColor.White;

  // King must not currently be in check
  if (isSquareAttackedBy(board, kingPos, opponentColor)) {
    return moves;
  }

  // Kingside castling
  const canCastleKingside =
    currentTurn === PieceColor.White ? castlingRights.whiteKingside : castlingRights.blackKingside;

  if (canCastleKingside) {
    // Check rook is present
    const rookKingsidePos: Position = { row: kingRow, col: 7 };
    const rookKingside = getPieceAt(board, rookKingsidePos);
    const squaresEmpty =
      isSquareEmpty(board, { row: kingRow, col: 5 }) &&
      isSquareEmpty(board, { row: kingRow, col: 6 });
    const squaresNotAttacked =
      !isSquareAttackedBy(board, { row: kingRow, col: 5 }, opponentColor) &&
      !isSquareAttackedBy(board, { row: kingRow, col: 6 }, opponentColor);

    if (
      rookKingside &&
      rookKingside.type === PieceType.Rook &&
      rookKingside.color === currentTurn &&
      squaresEmpty &&
      squaresNotAttacked
    ) {
      moves.push({
        from: kingPos,
        to: { row: kingRow, col: 6 },
        piece: kingPiece,
        moveType: MoveType.CastleKingside,
      });
    }
  }

  // Queenside castling
  const canCastleQueenside =
    currentTurn === PieceColor.White ? castlingRights.whiteQueenside : castlingRights.blackQueenside;

  if (canCastleQueenside) {
    const rookQueensidePos: Position = { row: kingRow, col: 0 };
    const rookQueenside = getPieceAt(board, rookQueensidePos);
    const squaresEmpty =
      isSquareEmpty(board, { row: kingRow, col: 1 }) &&
      isSquareEmpty(board, { row: kingRow, col: 2 }) &&
      isSquareEmpty(board, { row: kingRow, col: 3 });
    // King passes through col 3 and col 2 (lands on col 2)
    const squaresNotAttacked =
      !isSquareAttackedBy(board, { row: kingRow, col: 3 }, opponentColor) &&
      !isSquareAttackedBy(board, { row: kingRow, col: 2 }, opponentColor);

    if (
      rookQueenside &&
      rookQueenside.type === PieceType.Rook &&
      rookQueenside.color === currentTurn &&
      squaresEmpty &&
      squaresNotAttacked
    ) {
      moves.push({
        from: kingPos,
        to: { row: kingRow, col: 2 },
        piece: kingPiece,
        moveType: MoveType.CastleQueenside,
      });
    }
  }

  return moves;
}

// ---------------------------------------------------------------------------
// generateEnPassantMoves
// ---------------------------------------------------------------------------
export function generateEnPassantMoves(
  gameState: GameState,
  position: Position,
  piece: Piece
): Move[] {
  if (!gameState || typeof gameState !== 'object') {
    throw new TypeError('gameState must be a valid GameState object');
  }
  if (!position || typeof position !== 'object' || typeof position.row !== 'number' || typeof position.col !== 'number') {
    throw new TypeError('position must be a valid Position object with numeric row and col');
  }
  if (!piece || typeof piece !== 'object' || !piece.type || !piece.color) {
    throw new TypeError('piece must be a valid Piece object with type and color');
  }

  const moves: Move[] = [];

  // En passant only applies to pawns
  if (piece.type !== PieceType.Pawn) {
    return moves;
  }

  const { board, enPassantTarget } = gameState;

  if (!board) {
    throw new Error('gameState is missing required field: board');
  }

  if (!enPassantTarget) {
    return moves;
  }

  // Verify piece color matches piece on board at position
  const boardPiece = getPieceAt(board, position);
  if (!boardPiece || boardPiece.type !== PieceType.Pawn || boardPiece.color !== piece.color) {
    return moves;
  }

  // Per board layout: White occupies rows 6-7, Black occupies rows 0-1
  // White pawns move from row 6 toward row 0 (decreasing row)
  // Black pawns move from row 1 toward row 7 (increasing row)
  // En passant row for white: row 3 (5th rank from white's perspective)
  // En passant row for black: row 4 (5th rank from black's perspective)
  const expectedRow = piece.color === PieceColor.White ? 3 : 4;

  if (position.row !== expectedRow) {
    return moves;
  }

  // The en passant target square must be diagonally adjacent
  const colDiff = Math.abs(position.col - enPassantTarget.col);
  const direction = piece.color === PieceColor.White ? -1 : 1; // row direction of pawn movement

  if (colDiff !== 1) {
    return moves;
  }

  // Check row: target row should be one step in pawn's movement direction
  if (enPassantTarget.row !== position.row + direction) {
    return moves;
  }

  // The captured pawn is on the same row as the capturing pawn, adjacent column
  const capturedPawnPos: Position = { row: position.row, col: enPassantTarget.col };
  const capturedPawn = getPieceAt(board, capturedPawnPos);

  if (
    !capturedPawn ||
    capturedPawn.type !== PieceType.Pawn ||
    capturedPawn.color === piece.color
  ) {
    return moves;
  }

  moves.push({
    from: position,
    to: enPassantTarget,
    piece: piece,
    moveType: MoveType.EnPassant,
    capturedPiece: capturedPawn,
  });

  return moves;
}

// ---------------------------------------------------------------------------
// isPromotionMove
// ---------------------------------------------------------------------------
export function isPromotionMove(piece: Piece, to: Position): boolean {
  if (!piece || typeof piece !== 'object' || !piece.type || !piece.color) {
    throw new TypeError('piece must be a valid Piece object with type and color');
  }
  if (!to || typeof to !== 'object' || typeof to.row !== 'number' || typeof to.col !== 'number') {
    throw new TypeError('to must be a valid Position object with numeric row and col');
  }

  if (piece.type !== PieceType.Pawn) {
    return false;
  }

  // Per board contract: Black occupies rows 0-1, White occupies rows 6-7
  // White pawns move toward row 0; promotion when reaching row 0
  // Black pawns move toward row 7; promotion when reaching row 7
  if (piece.color === PieceColor.White) {
    return to.row === 0;
  } else {
    return to.row === 7;
  }
}