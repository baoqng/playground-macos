// bloom-deps:

import { Board, Color, Move, MoveType, Piece, PieceType, Position, Square } from './types';
import { cloneBoard, getPiece, isInBounds, setPiece } from './board';
import { isKingInCheck, isSquareAttackedBy } from './checkDetection';

export function isPromotionMove(piece: Piece, toRow: number): boolean {
  if (piece.type !== 'pawn') return false;
  if (piece.color === 'white') return toRow === 0;
  if (piece.color === 'black') return toRow === 7;
  return false;
}

export function getPromotionMoves(
  from: Position,
  to: Position,
  piece: Piece,
  capturedPiece: Square
): Move[] {
  if (piece.type !== 'pawn') return [];
  if (!isPromotionMove(piece, to.row)) return [];

  const promotionPieces: PieceType[] = ['queen', 'rook', 'bishop', 'knight'];
  const moveType: MoveType = capturedPiece !== null ? 'capture' : 'promotion';

  return promotionPieces.map((promotionPiece) => ({
    from: { row: from.row, col: from.col },
    to: { row: to.row, col: to.col },
    piece,
    capturedPiece: capturedPiece as Piece | null,
    moveType,
    promotionPiece,
  }));
}

export function getEnPassantMoves(
  board: Board,
  position: Position,
  piece: Piece,
  enPassantTarget: Position | null
): Move[] {
  if (piece.type !== 'pawn') return [];
  if (enPassantTarget === null) return [];

  const moves: Move[] = [];
  const { row, col } = position;
  const direction = piece.color === 'white' ? -1 : 1;

  const targetRow = enPassantTarget.row;
  const targetCol = enPassantTarget.col;

  // The en passant target square is where the pawn lands (behind the captured pawn)
  // The captured pawn is on the same row as the attacking pawn, one col over
  const capturedPawnRow = row;
  const capturedPawnCol = targetCol;

  // Check if our pawn is on the correct row to perform en passant
  const expectedRow = piece.color === 'white' ? 3 : 4;
  if (row !== expectedRow) return [];

  // Check if the en passant target is diagonally adjacent
  if (targetRow !== row + direction) return [];
  if (Math.abs(targetCol - col) !== 1) return [];

  // The captured pawn
  const capturedPawnSquare = getPiece(board, { row: capturedPawnRow, col: capturedPawnCol });
  if (
    capturedPawnSquare === null ||
    capturedPawnSquare.type !== 'pawn' ||
    capturedPawnSquare.color === piece.color
  ) {
    return [];
  }

  moves.push({
    from: { row, col },
    to: { row: targetRow, col: targetCol },
    piece,
    capturedPiece: capturedPawnSquare,
    moveType: 'enPassant',
  });

  return moves;
}

function isPathClear(board: Board, row: number, cols: number[]): boolean {
  for (const col of cols) {
    if (getPiece(board, { row, col }) !== null) return false;
  }
  return true;
}

function isPathSafe(board: Board, row: number, cols: number[], attackerColor: Color): boolean {
  for (const col of cols) {
    if (isSquareAttackedBy(board, { row, col }, attackerColor)) return false;
  }
  return true;
}

export function getCastlingMoves(board: Board, color: Color): Move[] {
  const moves: Move[] = [];

  // Black occupies rows 0-1, White occupies rows 6-7
  const kingRow = color === 'white' ? 7 : 0;
  const kingCol = 4;

  const kingSquare = getPiece(board, { row: kingRow, col: kingCol });
  if (kingSquare === null || kingSquare.type !== 'king' || kingSquare.color !== color) {
    return [];
  }
  if (kingSquare.hasMoved) return [];

  // King must not currently be in check
  if (isKingInCheck(board, color)) return [];

  const opponentColor: Color = color === 'white' ? 'black' : 'white';

  // Kingside castling
  const kingsideRookCol = 7;
  const kingsideRook = getPiece(board, { row: kingRow, col: kingsideRookCol });
  if (
    kingsideRook !== null &&
    kingsideRook.type === 'rook' &&
    kingsideRook.color === color &&
    !kingsideRook.hasMoved
  ) {
    const clearCols = [5, 6];
    const safeCols = [4, 5, 6]; // king passes through 4, 5, lands on 6
    if (isPathClear(board, kingRow, clearCols) && isPathSafe(board, kingRow, safeCols, opponentColor)) {
      moves.push({
        from: { row: kingRow, col: kingCol },
        to: { row: kingRow, col: 6 },
        piece: kingSquare,
        capturedPiece: null,
        moveType: 'castleKingside',
      });
    }
  }

  // Queenside castling
  const queensideRookCol = 0;
  const queensideRook = getPiece(board, { row: kingRow, col: queensideRookCol });
  if (
    queensideRook !== null &&
    queensideRook.type === 'rook' &&
    queensideRook.color === color &&
    !queensideRook.hasMoved
  ) {
    const clearCols = [1, 2, 3];
    const safeCols = [2, 3, 4]; // king passes through 4, 3, lands on 2
    if (isPathClear(board, kingRow, clearCols) && isPathSafe(board, kingRow, safeCols, opponentColor)) {
      moves.push({
        from: { row: kingRow, col: kingCol },
        to: { row: kingRow, col: 2 },
        piece: kingSquare,
        capturedPiece: null,
        moveType: 'castleQueenside',
      });
    }
  }

  return moves;
}