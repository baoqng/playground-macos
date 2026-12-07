// bloom-deps:
import { Piece, Move, Position, Color, CastlingRights } from '../types';
import { isKingInCheck } from '../detection/isKingInCheck';

export function isMoveLegal(
  board: (Piece | null)[][],
  move: Move,
  enPassantTarget: Position | null,
  castlingRights: CastlingRights,
  currentTurn: Color
): boolean {
  // Validate board dimensions
  if (!board || board.length !== 8) {
    throw new Error('Board must be an 8x8 array');
  }
  for (let r = 0; r < 8; r++) {
    if (!board[r] || board[r].length !== 8) {
      throw new Error('Board must be an 8x8 array');
    }
  }

  // Validate move positions
  if (
    move.from.row < 0 || move.from.row > 7 ||
    move.from.col < 0 || move.from.col > 7
  ) {
    throw new Error('move.from references a position outside [0, 7] bounds');
  }
  if (
    move.to.row < 0 || move.to.row > 7 ||
    move.to.col < 0 || move.to.col > 7
  ) {
    throw new Error('move.to references a position outside [0, 7] bounds');
  }

  // Validate currentTurn
  if (currentTurn !== 'white' && currentTurn !== 'black') {
    throw new Error('currentTurn must be "white" or "black"');
  }

  // Validate piece at from position
  const piece = board[move.from.row][move.from.col];
  if (piece === null || piece === undefined) {
    throw new Error('board[move.from.row][move.from.col] is null or not a Piece');
  }
  if (piece.color !== currentTurn) {
    throw new Error('The piece at move.from does not match currentTurn color');
  }

  // Clone the board
  const clonedBoard: (Piece | null)[][] = board.map(row => row.map(cell => cell ? { ...cell } : null));

  // Apply the move to the cloned board
  const movingPiece = clonedBoard[move.from.row][move.from.col];

  // Handle en passant capture
  if (move.isEnPassant && enPassantTarget !== null) {
    // Remove the captured pawn
    // The captured pawn is on the same column as the target square, but on the moving pawn's row
    const capturedPawnRow = move.from.row;
    const capturedPawnCol = move.to.col;
    clonedBoard[capturedPawnRow][capturedPawnCol] = null;
  }

  // Handle castling
  if (move.isCastling) {
    const row = move.from.row;
    const kingToCol = move.to.col;

    // Determine if kingside or queenside
    if (kingToCol > move.from.col) {
      // Kingside castling: king moves from col 4 to col 6, rook moves from col 7 to col 5
      clonedBoard[row][6] = movingPiece;
      clonedBoard[row][4] = null;
      const rook = clonedBoard[row][7];
      clonedBoard[row][5] = rook;
      clonedBoard[row][7] = null;
    } else {
      // Queenside castling: king moves from col 4 to col 2, rook moves from col 0 to col 3
      clonedBoard[row][2] = movingPiece;
      clonedBoard[row][4] = null;
      const rook = clonedBoard[row][0];
      clonedBoard[row][3] = rook;
      clonedBoard[row][0] = null;
    }
  } else {
    // Normal move
    // Handle promotion
    if (move.promotion && movingPiece) {
      clonedBoard[move.to.row][move.to.col] = { type: move.promotion, color: movingPiece.color };
    } else {
      clonedBoard[move.to.row][move.to.col] = movingPiece;
    }
    clonedBoard[move.from.row][move.from.col] = null;
  }

  // Check if the current player's king is in check after the move
  const inCheck = isKingInCheck(clonedBoard, currentTurn);

  return !inCheck;
}