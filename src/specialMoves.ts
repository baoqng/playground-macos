// bloom-deps:

import {
  Board,
  CastlingRights,
  GameState,
  Move,
  MoveType,
  Piece,
  PieceColor,
  PieceType,
  Position,
} from './types';

import {
  cloneBoard,
  findKing,
  getPiece,
  isInBounds,
} from './board';

// ---------------------------------------------------------------------------
// En Passant
// ---------------------------------------------------------------------------

export function getEnPassantMoves(
  board: Board,
  pos: Position,
  piece: Piece,
  enPassantTarget: Position | null
): Move[] {
  const moves: Move[] = [];

  if (piece.type !== PieceType.Pawn) {
    return moves;
  }

  if (enPassantTarget === null) {
    return moves;
  }

  const { row, col } = pos;
  const direction = piece.color === PieceColor.White ? -1 : 1;

  // The pawn must be on the correct rank to capture en passant
  // White pawns capture upward (row decreases), Black pawns capture downward (row increases)
  const targetRow = row + direction;

  if (targetRow !== enPassantTarget.row) {
    return moves;
  }

  // The en passant target column must be adjacent to the pawn
  if (
    enPassantTarget.col === col - 1 ||
    enPassantTarget.col === col + 1
  ) {
    // The captured pawn is on the same row as the capturing pawn, one column over
    const capturedPawnPos: Position = { row, col: enPassantTarget.col };
    const capturedPiece = getPiece(board, capturedPawnPos);

    moves.push({
      from: { row, col },
      to: { row: enPassantTarget.row, col: enPassantTarget.col },
      type: MoveType.EnPassant,
      capturedPiece: capturedPiece,
    });
  }

  return moves;
}

// ---------------------------------------------------------------------------
// Castling
// ---------------------------------------------------------------------------

export function getCastlingMoves(
  board: Board,
  pos: Position,
  piece: Piece,
  castlingRights: CastlingRights,
  getAttackedSquaresFn: (board: Board, color: PieceColor) => Position[]
): Move[] {
  const moves: Move[] = [];

  if (piece.type !== PieceType.King) {
    return moves;
  }

  if (piece.hasMoved) {
    return moves;
  }

  const { row, col } = pos;
  const isWhite = piece.color === PieceColor.White;
  const opponentColor = isWhite ? PieceColor.Black : PieceColor.White;

  // Get squares attacked by opponent to verify king's path is safe
  const attackedSquares = getAttackedSquaresFn(board, opponentColor);

  const isSquareAttacked = (r: number, c: number): boolean => {
    return attackedSquares.some((sq) => sq.row === r && sq.col === c);
  };

  // King must not currently be in check
  if (isSquareAttacked(row, col)) {
    return moves;
  }

  // Kingside castling
  const kingsideRight = isWhite
    ? castlingRights.whiteKingside
    : castlingRights.blackKingside;

  if (kingsideRight) {
    const rookCol = 7;
    const rook = getPiece(board, { row, col: rookCol });

    if (
      rook !== null &&
      rook.type === PieceType.Rook &&
      rook.color === piece.color &&
      !rook.hasMoved
    ) {
      // Squares between king and rook must be empty: cols 5 and 6
      const squaresBetweenEmpty =
        getPiece(board, { row, col: col + 1 }) === null &&
        getPiece(board, { row, col: col + 2 }) === null;

      // King must not pass through or land on attacked squares
      const pathSafe =
        !isSquareAttacked(row, col + 1) &&
        !isSquareAttacked(row, col + 2);

      if (squaresBetweenEmpty && pathSafe) {
        moves.push({
          from: { row, col },
          to: { row, col: col + 2 },
          type: MoveType.CastleKingside,
        });
      }
    }
  }

  // Queenside castling
  const queensideRight = isWhite
    ? castlingRights.whiteQueenside
    : castlingRights.blackQueenside;

  if (queensideRight) {
    const rookCol = 0;
    const rook = getPiece(board, { row, col: rookCol });

    if (
      rook !== null &&
      rook.type === PieceType.Rook &&
      rook.color === piece.color &&
      !rook.hasMoved
    ) {
      // Squares between king and rook must be empty: cols 1, 2, 3
      const squaresBetweenEmpty =
        getPiece(board, { row, col: col - 1 }) === null &&
        getPiece(board, { row, col: col - 2 }) === null &&
        getPiece(board, { row, col: col - 3 }) === null;

      // King must not pass through or land on attacked squares (cols 2 and 3 from king)
      const pathSafe =
        !isSquareAttacked(row, col - 1) &&
        !isSquareAttacked(row, col - 2);

      if (squaresBetweenEmpty && pathSafe) {
        moves.push({
          from: { row, col },
          to: { row, col: col - 2 },
          type: MoveType.CastleQueenside,
        });
      }
    }
  }

  return moves;
}

// ---------------------------------------------------------------------------
// Pawn Promotion Detection
// ---------------------------------------------------------------------------

export function isPawnPromotion(piece: Piece, toRow: number): boolean {
  if (piece.type !== PieceType.Pawn) {
    return false;
  }

  if (piece.color === PieceColor.White) {
    return toRow === 0;
  } else {
    return toRow === 7;
  }
}

// ---------------------------------------------------------------------------
// Aggregate Special Moves
// ---------------------------------------------------------------------------

export function getSpecialMoves(
  state: GameState,
  pos: Position,
  getAttackedSquaresFn: (board: Board, color: PieceColor) => Position[]
): Move[] {
  const { board, enPassantTarget, castlingRights } = state;
  const piece = getPiece(board, pos);

  if (piece === null) {
    return [];
  }

  const specialMoves: Move[] = [];

  // En passant
  try {
    const enPassantMoves = getEnPassantMoves(board, pos, piece, enPassantTarget);
    specialMoves.push(...enPassantMoves);
  } catch (error) {
    throw new Error('getSpecialMoves: failed to compute en passant moves', { cause: error });
  }

  // Castling
  try {
    const castlingMoves = getCastlingMoves(
      board,
      pos,
      piece,
      castlingRights,
      getAttackedSquaresFn
    );
    specialMoves.push(...castlingMoves);
  } catch (error) {
    throw new Error('getSpecialMoves: failed to compute castling moves', { cause: error });
  }

  // Promotion flags: annotate any moves that reach the promotion rank
  // Note: This function returns ADDITIONAL special moves, not all moves.
  // Promotion is detected on existing pawn moves, so we return special
  // en-passant-with-promotion if applicable (edge case).
  for (const move of specialMoves) {
    if (
      piece.type === PieceType.Pawn &&
      isPawnPromotion(piece, move.to.row)
    ) {
      // En passant promotion is theoretically impossible (pawn would already
      // be on 5th rank), but handle defensively
      if (move.type === MoveType.EnPassant) {
        (move as Move).type = MoveType.PromotionCapture;
        (move as Move).promotionType = PieceType.Queen;
      }
    }
  }

  return specialMoves;
}