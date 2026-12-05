// bloom-deps:
import { Board, Position, Move, CastlingRights, PieceColor, Piece, PieceType } from './types';

/**
 * Returns en passant capture moves for a pawn at the given position,
 * given the current en passant target square.
 *
 * CONVENTION: row 0 = rank 8 (Black back rank), row 7 = rank 1 (White back rank)
 * White pawns move in decreasing row direction (row 6 -> row 5 -> ... -> row 0)
 * Black pawns move in increasing row direction (row 1 -> row 2 -> ... -> row 7)
 */
export function getEnPassantMoves(
  board: Board,
  position: Position,
  enPassantTarget: Position | null
): Move[] {
  if (enPassantTarget === null || enPassantTarget === undefined) {
    return [];
  }

  if (
    !board ||
    !Array.isArray(board) ||
    typeof position !== 'object' ||
    position === null
  ) {
    throw new TypeError('board must be a Board array and position must be a Position object');
  }

  const { row, col } = position;
  const piece = board[row] && board[row][col];

  if (!piece || piece.type !== 'pawn') {
    return [];
  }

  const color = piece.color;

  // White pawns are on row 6 at start, move toward row 0
  // En passant for white: pawn must be on row 3 (rank 5), target row is row 2 (rank 6)
  // En passant for black: pawn must be on row 4 (rank 4), target row is row 5 (rank 3)
  const expectedRow = color === 'white' ? 3 : 4;

  if (row !== expectedRow) {
    return [];
  }

  const moves: Move[] = [];
  const { row: epRow, col: epCol } = enPassantTarget;

  // The en passant target must be in the row just ahead of the pawn
  const direction = color === 'white' ? -1 : 1;
  const expectedEpRow = row + direction;

  if (epRow !== expectedEpRow) {
    return [];
  }

  // The pawn must be adjacent (same row, col ± 1) to the target col
  if (Math.abs(epCol - col) === 1) {
    // The captured pawn is on the same row as our pawn, at epCol
    const capturedPawnRow = row;
    const capturedPawnCol = epCol;
    const capturedPiece: Piece | null =
      board[capturedPawnRow] && board[capturedPawnRow][capturedPawnCol]
        ? board[capturedPawnRow][capturedPawnCol]
        : null;

    const move: Move = {
      from: { row, col },
      to: { row: epRow, col: epCol },
      capturedPiece: capturedPiece,
      isEnPassant: true,
      isCastling: false,
      isPromotion: false,
    };

    moves.push(move);
  }

  return moves;
}

/**
 * Returns castling moves for the given color, checking:
 * - Castling rights exist
 * - Squares between king and rook are empty
 * - King is not currently in check
 * - Squares the king passes through are not attacked
 */
export function getCastlingMoves(
  board: Board,
  color: PieceColor,
  castlingRights: CastlingRights,
  isSquareAttacked: (board: Board, pos: Position, byColor: PieceColor) => boolean
): Move[] {
  if (!board || !Array.isArray(board)) {
    throw new TypeError('board must be a Board array');
  }
  if (color !== 'white' && color !== 'black') {
    throw new TypeError('color must be a PieceColor ("white" or "black")');
  }
  if (!castlingRights || typeof castlingRights !== 'object') {
    throw new TypeError('castlingRights must be a CastlingRights object');
  }
  if (typeof isSquareAttacked !== 'function') {
    throw new TypeError('isSquareAttacked must be a function');
  }

  const moves: Move[] = [];
  const opponentColor: PieceColor = color === 'white' ? 'black' : 'white';

  // White: king at row 7, col 4; Black: king at row 0, col 4
  const kingRow = color === 'white' ? 7 : 0;
  const kingCol = 4;

  // Verify king is actually there
  const kingSquare = board[kingRow] && board[kingRow][kingCol];
  if (
    !kingSquare ||
    typeof kingSquare !== 'object' ||
    kingSquare.type !== 'king' ||
    kingSquare.color !== color
  ) {
    return [];
  }

  // King must not be in check
  if (isSquareAttacked(board, { row: kingRow, col: kingCol }, opponentColor)) {
    return [];
  }

  // Kingside castling
  const kingsideRight =
    color === 'white' ? castlingRights.whiteKingside : castlingRights.blackKingside;

  if (kingsideRight) {
    // Rook at col 7; squares col 5 and col 6 must be empty
    const kingsideRookSquare = board[kingRow] && board[kingRow][7];
    const squareF = board[kingRow] && board[kingRow][5]; // col 5 (f-file)
    const squareG = board[kingRow] && board[kingRow][6]; // col 6 (g-file)

    const rookPresent =
      kingsideRookSquare &&
      typeof kingsideRookSquare === 'object' &&
      kingsideRookSquare.type === 'rook' &&
      kingsideRookSquare.color === color;

    const pathClear = !squareF && !squareG;

    // King must not pass through or land on attacked squares (col 5 and col 6)
    const squareFAttacked = isSquareAttacked(board, { row: kingRow, col: 5 }, opponentColor);
    const squareGAttacked = isSquareAttacked(board, { row: kingRow, col: 6 }, opponentColor);

    if (rookPresent && pathClear && !squareFAttacked && !squareGAttacked) {
      const move: Move = {
        from: { row: kingRow, col: kingCol },
        to: { row: kingRow, col: 6 },
        capturedPiece: null,
        isEnPassant: false,
        isCastling: true,
        isPromotion: false,
      };
      moves.push(move);
    }
  }

  // Queenside castling
  const queensideRight =
    color === 'white' ? castlingRights.whiteQueenside : castlingRights.blackQueenside;

  if (queensideRight) {
    // Rook at col 0; squares col 1, col 2, col 3 must be empty
    const queensideRookSquare = board[kingRow] && board[kingRow][0];
    const squareB = board[kingRow] && board[kingRow][1]; // col 1 (b-file)
    const squareC = board[kingRow] && board[kingRow][2]; // col 2 (c-file)
    const squareD = board[kingRow] && board[kingRow][3]; // col 3 (d-file)

    const rookPresent =
      queensideRookSquare &&
      typeof queensideRookSquare === 'object' &&
      queensideRookSquare.type === 'rook' &&
      queensideRookSquare.color === color;

    const pathClear = !squareB && !squareC && !squareD;

    // King passes through col 3 and col 2 (d-file and c-file)
    const squareDAttacked = isSquareAttacked(board, { row: kingRow, col: 3 }, opponentColor);
    const squareCAttacked = isSquareAttacked(board, { row: kingRow, col: 2 }, opponentColor);

    if (rookPresent && pathClear && !squareDAttacked && !squareCAttacked) {
      const move: Move = {
        from: { row: kingRow, col: kingCol },
        to: { row: kingRow, col: 2 },
        capturedPiece: null,
        isEnPassant: false,
        isCastling: true,
        isPromotion: false,
      };
      moves.push(move);
    }
  }

  return moves;
}

/**
 * Returns true if moving the pawn from `from` to `to` constitutes a promotion.
 * White pawns promote when reaching row 0; Black pawns promote when reaching row 7.
 */
export function isPromotionMove(board: Board, from: Position, to: Position): boolean {
  if (!board || !Array.isArray(board)) {
    throw new TypeError('board must be a Board array');
  }
  if (!from || typeof from !== 'object' || typeof from.row !== 'number' || typeof from.col !== 'number') {
    throw new TypeError('from must be a Position object with numeric row and col');
  }
  if (!to || typeof to !== 'object' || typeof to.row !== 'number' || typeof to.col !== 'number') {
    throw new TypeError('to must be a Position object with numeric row and col');
  }

  const piece = board[from.row] && board[from.row][from.col];

  if (!piece || typeof piece !== 'object' || piece.type !== 'pawn') {
    return false;
  }

  const color = piece.color;

  // White promotes at row 0 (rank 8), Black promotes at row 7 (rank 1)
  if (color === 'white' && to.row === 0) {
    return true;
  }
  if (color === 'black' && to.row === 7) {
    return true;
  }

  return false;
}

/**
 * Returns a new Move object with promotion flags set if the move is a promotion.
 * Automatically promotes to queen per the pinned behavioral contract.
 */
export function flagPromotion(move: Move, board: Board): Move {
  if (!move || typeof move !== 'object') {
    throw new TypeError('move must be a Move object');
  }
  if (!board || !Array.isArray(board)) {
    throw new TypeError('board must be a Board array');
  }

  if (isPromotionMove(board, move.from, move.to)) {
    return {
      ...move,
      isPromotion: true,
      promotionPiece: 'queen' as PieceType,
    };
  }

  return { ...move };
}