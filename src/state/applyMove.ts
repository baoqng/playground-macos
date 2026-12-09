// bloom-deps:
import { Board, Move, Piece } from '../types';

export function applyMove(board: Board, move: Move): Board {
  if (!Array.isArray(board) || board.length !== 8 || board.some(row => !Array.isArray(row) || row.length !== 8)) {
    throw new Error('board is not an 8×8 array structure');
  }

  if (move.to.row < 0 || move.to.row > 7 || move.to.col < 0 || move.to.col > 7) {
    throw new Error('move.to.row or move.to.col is out of bounds');
  }

  const piece = board[move.from.row][move.from.col];
  if (piece === null) {
    throw new Error('board[move.from.row][move.from.col] is null');
  }

  // Deep copy the board
  const newBoard: Board = board.map(row => row.map(cell => cell === null ? null : { ...cell }));

  // Clear the source square
  newBoard[move.from.row][move.from.col] = null;

  // Determine what piece to place at destination
  let pieceToPlace: Piece;
  if (move.isPromotion === true) {
    pieceToPlace = { type: 'queen', color: piece.color };
  } else {
    pieceToPlace = { ...piece };
  }

  // Place piece at destination
  newBoard[move.to.row][move.to.col] = pieceToPlace;

  // Handle en passant: remove the captured pawn
  if (move.isEnPassant === true && move.capturedPiecePos !== undefined) {
    newBoard[move.capturedPiecePos.row][move.capturedPiecePos.col] = null;
  }

  // Handle castling: relocate the rook
  if (move.isCastling === true) {
    const row = move.to.row;
    if (move.to.col === 6) {
      // Kingside: rook moves from col 7 to col 5
      const rook = newBoard[row][7];
      newBoard[row][7] = null;
      newBoard[row][5] = rook;
    } else if (move.to.col === 2) {
      // Queenside: rook moves from col 0 to col 3
      const rook = newBoard[row][0];
      newBoard[row][0] = null;
      newBoard[row][3] = rook;
    }
  }

  return newBoard;
}