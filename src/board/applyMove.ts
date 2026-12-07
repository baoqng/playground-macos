// bloom-deps:
import { BoardState, Move, Piece } from '../types';

export function applyMove(board: BoardState, move: Move): BoardState {
  // Deep copy the board
  const newBoard: BoardState = board.map(row => row.map(cell => cell ? { ...cell } : null));

  const { from, to } = move;

  const piece = newBoard[from.row]?.[from.col] ?? null;
  if (piece === null) {
    return newBoard;
  }

  // Handle en passant capture removal
  if (move.isEnPassant) {
    // The captured pawn is on the same row as the moving pawn's origin, same col as destination
    const capturedPawnRow = from.row;
    const capturedPawnCol = to.col;
    if (newBoard[capturedPawnRow] !== undefined) {
      newBoard[capturedPawnRow][capturedPawnCol] = null;
    }
  }

  // Handle castling: move the rook
  if (move.isCastling) {
    const row = from.row;
    // Determine if kingside or queenside based on king movement direction
    const isKingside = to.col > from.col;

    if (isKingside) {
      // Rook moves from col 7 to col 5
      const rook = newBoard[row]?.[7] ?? null;
      if (newBoard[row] !== undefined) {
        newBoard[row][7] = null;
        newBoard[row][5] = rook;
      }
    } else {
      // Queenside: Rook moves from col 0 to col 3
      const rook = newBoard[row]?.[0] ?? null;
      if (newBoard[row] !== undefined) {
        newBoard[row][0] = null;
        newBoard[row][3] = rook;
      }
    }
  }

  // Move the piece to the destination
  if (newBoard[from.row] !== undefined) {
    newBoard[from.row][from.col] = null;
  }

  if (newBoard[to.row] !== undefined) {
    newBoard[to.row][to.col] = piece;
  }

  // Handle pawn promotion
  if (piece.type === 'pawn') {
    const promotionRow = piece.color === 'white' ? 7 : 0;
    if (to.row === promotionRow) {
      const promotedPiece: Piece = {
        type: move.promotionType ?? 'queen',
        color: piece.color,
      };
      if (newBoard[to.row] !== undefined) {
        newBoard[to.row][to.col] = promotedPiece;
      }
    }
  }

  return newBoard;
}