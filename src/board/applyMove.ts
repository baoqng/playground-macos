// bloom-deps:
import { Board, Move, Piece } from '../types';
import { cloneBoard } from './cloneBoard';

export function applyMove(board: Board, move: Move): Board {
  if (board === null || board === undefined) {
    throw new Error('board is null or undefined');
  }
  if (move === null || move === undefined) {
    throw new Error('move is null or undefined');
  }
  if (!Array.isArray(board) || board.length !== 8 || board.some(row => !Array.isArray(row) || row.length !== 8)) {
    throw new Error('board dimensions are invalid');
  }

  const newBoard: Board = cloneBoard(board);

  const piece: Piece | null = newBoard[move.from.row][move.from.col];

  // Move the piece from source to destination
  newBoard[move.to.row][move.to.col] = piece;
  newBoard[move.from.row][move.from.col] = null;

  // Handle en passant capture
  if (move.isEnPassant === true && move.capturedPiecePos !== undefined) {
    newBoard[move.capturedPiecePos.row][move.capturedPiecePos.col] = null;
  }

  // Handle castling rook repositioning
  if (move.isCastling === true) {
    const row = move.from.row;
    const isKingside = move.to.col > move.from.col;

    if (row === 0) {
      // White
      if (isKingside) {
        // White kingside: rook from (0,7) to (0,5)
        newBoard[0][5] = newBoard[0][7];
        newBoard[0][7] = null;
      } else {
        // White queenside: rook from (0,0) to (0,3)
        newBoard[0][3] = newBoard[0][0];
        newBoard[0][0] = null;
      }
    } else if (row === 7) {
      // Black
      if (isKingside) {
        // Black kingside: rook from (7,7) to (7,5)
        newBoard[7][5] = newBoard[7][7];
        newBoard[7][7] = null;
      } else {
        // Black queenside: rook from (7,0) to (7,3)
        newBoard[7][3] = newBoard[7][0];
        newBoard[7][0] = null;
      }
    }
  }

  // Handle pawn promotion
  if (move.isPromotion === true && piece !== null) {
    newBoard[move.to.row][move.to.col] = {
      type: 'queen',
      color: piece.color,
    };
  }

  return newBoard;
}