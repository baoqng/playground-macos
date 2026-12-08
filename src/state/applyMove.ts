// bloom-deps:
import { BoardState, Move, PieceType, Color } from '../types';
import { cloneBoard } from '../utils/cloneBoard';

export function applyMove(board: BoardState, move: Move): BoardState {
  if (board === null || board === undefined) {
    throw new Error('board is null or undefined');
  }
  if (move === null || move === undefined) {
    throw new Error('move is null or undefined');
  }

  const numRows = board.length;
  const numCols = numRows > 0 ? board[0].length : 0;

  const isOutOfBounds = (row: number, col: number): boolean => {
    return row < 0 || row >= numRows || col < 0 || col >= numCols;
  };

  if (isOutOfBounds(move.from.row, move.from.col)) {
    throw new Error(`Source position (${move.from.row}, ${move.from.col}) is out of bounds`);
  }
  if (isOutOfBounds(move.to.row, move.to.col)) {
    throw new Error(`Destination position (${move.to.row}, ${move.to.col}) is out of bounds`);
  }

  const newBoard: BoardState = cloneBoard(board);

  const piece = newBoard[move.from.row][move.from.col];

  // Move the piece from source to destination
  newBoard[move.to.row][move.to.col] = piece;
  newBoard[move.from.row][move.from.col] = null;

  // Handle en passant: remove the captured pawn at capturedPiecePos
  if (move.isEnPassant === true && move.capturedPiecePos !== undefined) {
    newBoard[move.capturedPiecePos.row][move.capturedPiecePos.col] = null;
  }

  // Handle castling: reposition the rook
  if (move.isCastling === true) {
    const row = move.to.row;
    if (move.to.col === 6) {
      // Kingside castling: move rook from col 7 to col 5
      const rook = newBoard[row][7];
      newBoard[row][5] = rook;
      newBoard[row][7] = null;
    } else if (move.to.col === 2) {
      // Queenside castling: move rook from col 0 to col 3
      const rook = newBoard[row][0];
      newBoard[row][3] = rook;
      newBoard[row][0] = null;
    }
  }

  // Handle promotion: replace the pawn at destination with a Queen
  if (move.isPromotion === true) {
    const promotedPiece = newBoard[move.to.row][move.to.col];
    const color = promotedPiece !== null ? promotedPiece.color : (piece !== null ? piece.color : Color.White);
    newBoard[move.to.row][move.to.col] = {
      type: PieceType.Queen,
      color: color,
    };
  }

  return newBoard;
}