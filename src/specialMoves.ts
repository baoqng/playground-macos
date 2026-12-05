// bloom-deps:
import { Board, Position, Move, CastlingRights, PieceColor, Piece } from './types';

export function getEnPassantMoves(
  board: Board,
  position: Position,
  enPassantTarget: Position | null
): Move[] {
  if (enPassantTarget === null) {
    return [];
  }

  const { row, col } = position;

  if (typeof board !== 'object' || !Array.isArray(board)) {
    throw new TypeError('board must be a 2D array');
  }
  if (typeof position !== 'object' || position === null) {
    throw new TypeError('position must be an object');
  }

  const piece = board[row] != null ? board[row][col] : null;
  if (piece === null || piece === undefined) {
    return [];
  }

  if (piece.type !== 'pawn') {
    return [];
  }

  const color: PieceColor = piece.color;

  // White pawns are on rows 6-7, move upward (decreasing row index)
  // Black pawns are on rows 0-1, move downward (increasing row index)
  // En passant for white: pawn must be on row 3 (rank 5), enPassantTarget row must be row 2 (rank 6)
  // En passant for black: pawn must be on row 4 (rank 4), enPassantTarget row must be row 5 (rank 3)

  const expectedPawnRow = color === 'white' ? 3 : 4;
  const expectedTargetRow = color === 'white' ? 2 : 5;

  if (row !== expectedPawnRow) {
    return [];
  }

  if (enPassantTarget.row !== expectedTargetRow) {
    return [];
  }

  // The en passant target column must be adjacent to the pawn's column
  if (Math.abs(enPassantTarget.col - col) !== 1) {
    return [];
  }

  // The captured pawn is on the same row as the attacking pawn, same col as the target
  const capturedPawnRow = row;
  const capturedPawnCol = enPassantTarget.col;

  const capturedPawn: Piece | null =
    board[capturedPawnRow] != null ? board[capturedPawnRow][capturedPawnCol] : null;

  const move: Move = {
    from: { row, col },
    to: { row: enPassantTarget.row, col: enPassantTarget.col },
    capturedPiece: capturedPawn ?? null,
    isEnPassant: true,
  };

  return [move];
}

export function getCastlingMoves(
  board: Board,
  color: PieceColor,
  castlingRights: CastlingRights,
  isSquareAttacked: (board: Board, position: Position, byColor: PieceColor) => boolean
): Move[] {
  if (typeof board !== 'object' || !Array.isArray(board)) {
    throw new TypeError('board must be a 2D array');
  }
  if (color !== 'white' && color !== 'black') {
    throw new TypeError('color must be "white" or "black"');
  }
  if (typeof castlingRights !== 'object' || castlingRights === null) {
    throw new TypeError('castlingRights must be an object');
  }
  if (typeof isSquareAttacked !== 'function') {
    throw new TypeError('isSquareAttacked must be a function');
  }

  const moves: Move[] = [];

  // White: king on row 7, col 4; Black: king on row 0, col 4
  const kingRow = color === 'white' ? 7 : 0;
  const kingCol = 4;
  const opponentColor: PieceColor = color === 'white' ? 'black' : 'white';

  const kingPiece = board[kingRow] != null ? board[kingRow][kingCol] : null;
  if (
    kingPiece === null ||
    kingPiece === undefined ||
    kingPiece.type !== 'king' ||
    kingPiece.color !== color
  ) {
    return [];
  }

  // King must not be in check
  if (isSquareAttacked(board, { row: kingRow, col: kingCol }, opponentColor)) {
    return [];
  }

  const kingsideRight =
    color === 'white' ? castlingRights.whiteKingside : castlingRights.blackKingside;
  const queensideRight =
    color === 'white' ? castlingRights.whiteQueenside : castlingRights.blackQueenside;

  // Kingside castling: rook on col 7, squares col 5 and col 6 must be empty and not attacked
  if (kingsideRight) {
    const rookPiece = board[kingRow] != null ? board[kingRow][7] : null;
    const sq5 = board[kingRow] != null ? board[kingRow][5] : null;
    const sq6 = board[kingRow] != null ? board[kingRow][6] : null;

    const pathClear = sq5 === null && sq6 === null;
    const rookPresent =
      rookPiece !== null &&
      rookPiece !== undefined &&
      rookPiece.type === 'rook' &&
      rookPiece.color === color;

    if (pathClear && rookPresent) {
      const sq5Attacked = isSquareAttacked(board, { row: kingRow, col: 5 }, opponentColor);
      const sq6Attacked = isSquareAttacked(board, { row: kingRow, col: 6 }, opponentColor);

      if (!sq5Attacked && !sq6Attacked) {
        moves.push({
          from: { row: kingRow, col: kingCol },
          to: { row: kingRow, col: 6 },
          isCastling: true,
        });
      }
    }
  }

  // Queenside castling: rook on col 0, squares col 1, col 2, col 3 must be empty
  // King passes through col 3 and col 2; col 3 and col 2 must not be attacked
  if (queensideRight) {
    const rookPiece = board[kingRow] != null ? board[kingRow][0] : null;
    const sq1 = board[kingRow] != null ? board[kingRow][1] : null;
    const sq2 = board[kingRow] != null ? board[kingRow][2] : null;
    const sq3 = board[kingRow] != null ? board[kingRow][3] : null;

    const pathClear = sq1 === null && sq2 === null && sq3 === null;
    const rookPresent =
      rookPiece !== null &&
      rookPiece !== undefined &&
      rookPiece.type === 'rook' &&
      rookPiece.color === color;

    if (pathClear && rookPresent) {
      const sq3Attacked = isSquareAttacked(board, { row: kingRow, col: 3 }, opponentColor);
      const sq2Attacked = isSquareAttacked(board, { row: kingRow, col: 2 }, opponentColor);

      if (!sq3Attacked && !sq2Attacked) {
        moves.push({
          from: { row: kingRow, col: kingCol },
          to: { row: kingRow, col: 2 },
          isCastling: true,
        });
      }
    }
  }

  return moves;
}

export function markPromotionMoves(moves: Move[], board: Board): Move[] {
  if (!Array.isArray(moves)) {
    throw new TypeError('moves must be an array');
  }
  if (typeof board !== 'object' || !Array.isArray(board)) {
    throw new TypeError('board must be a 2D array');
  }

  return moves.map((move) => {
    if (typeof move !== 'object' || move === null) {
      return move;
    }

    const { from, to } = move;

    if (
      typeof from !== 'object' ||
      from === null ||
      typeof to !== 'object' ||
      to === null
    ) {
      return move;
    }

    const piece =
      board[from.row] != null ? board[from.row][from.col] : null;

    if (piece === null || piece === undefined || piece.type !== 'pawn') {
      return move;
    }

    // White pawn reaches row 0 (rank 8), Black pawn reaches row 7 (rank 1)
    const promotionRow = piece.color === 'white' ? 0 : 7;

    if (to.row === promotionRow) {
      return {
        ...move,
        isPromotion: true,
        promotionPiece: 'queen' as const,
      };
    }

    return move;
  });
}