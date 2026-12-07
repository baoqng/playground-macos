import { CastlingRights, Move, BoardState } from '../types';

export function updateCastlingRights(
  castlingRights: CastlingRights,
  move: Move,
  board: BoardState
): CastlingRights {
  const updated: CastlingRights = { ...castlingRights };

  // CONVENTION: rank 1 at array index 0 (white's back rank is row 0, black's is row 7)
  const WHITE_BACK_RANK = 0;
  const BLACK_BACK_RANK = 7;

  const WHITE_KING_COL = 4;
  const BLACK_KING_COL = 4;

  const KINGSIDE_ROOK_COL = 7;
  const QUEENSIDE_ROOK_COL = 0;

  const { from, to } = move;

  // Guard against null/undefined positions
  if (!from || !to) {
    return updated;
  }

  // If anything moves from white king's starting square, revoke both white castling rights
  if (from.row === WHITE_BACK_RANK && from.col === WHITE_KING_COL) {
    updated.whiteKingside = false;
    updated.whiteQueenside = false;
  }

  // If anything moves from black king's starting square, revoke both black castling rights
  if (from.row === BLACK_BACK_RANK && from.col === BLACK_KING_COL) {
    updated.blackKingside = false;
    updated.blackQueenside = false;
  }

  // If a rook moved from white's kingside starting square
  if (from.row === WHITE_BACK_RANK && from.col === KINGSIDE_ROOK_COL) {
    updated.whiteKingside = false;
  }

  // If a rook moved from white's queenside starting square
  if (from.row === WHITE_BACK_RANK && from.col === QUEENSIDE_ROOK_COL) {
    updated.whiteQueenside = false;
  }

  // If a rook moved from black's kingside starting square
  if (from.row === BLACK_BACK_RANK && from.col === KINGSIDE_ROOK_COL) {
    updated.blackKingside = false;
  }

  // If a rook moved from black's queenside starting square
  if (from.row === BLACK_BACK_RANK && from.col === QUEENSIDE_ROOK_COL) {
    updated.blackQueenside = false;
  }

  // If a rook was captured on white's kingside starting square
  if (to.row === WHITE_BACK_RANK && to.col === KINGSIDE_ROOK_COL) {
    updated.whiteKingside = false;
  }

  // If a rook was captured on white's queenside starting square
  if (to.row === WHITE_BACK_RANK && to.col === QUEENSIDE_ROOK_COL) {
    updated.whiteQueenside = false;
  }

  // If a rook was captured on black's kingside starting square
  if (to.row === BLACK_BACK_RANK && to.col === KINGSIDE_ROOK_COL) {
    updated.blackKingside = false;
  }

  // If a rook was captured on black's queenside starting square
  if (to.row === BLACK_BACK_RANK && to.col === QUEENSIDE_ROOK_COL) {
    updated.blackQueenside = false;
  }

  return updated;
}