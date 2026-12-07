// bloom-deps:
import { BoardState, Move, Piece, PieceType, Color, Square } from '../types';
import { cloneBoardState } from './cloneBoardState';

export function applyMove(state: BoardState, move: Move): BoardState {
  const { from, to } = move;

  // Validate from square contains a piece
  const fromPiece = state.board[from.row]?.[from.col];
  if (!fromPiece) {
    throw new Error(`No piece at from square (${from.row}, ${from.col})`);
  }

  // Validate piece belongs to active color
  if (fromPiece.color !== state.activeColor) {
    throw new Error(
      `Piece at (${from.row}, ${from.col}) belongs to ${fromPiece.color}, but active color is ${state.activeColor}`
    );
  }

  // Validate to square is in bounds
  if (to.row < 0 || to.row > 7 || to.col < 0 || to.col > 7) {
    throw new Error(`move.to (${to.row}, ${to.col}) is out of board bounds`);
  }

  // Validate from !== to
  if (from.row === to.row && from.col === to.col) {
    throw new Error(`move.from and move.to are the same square (${from.row}, ${from.col})`);
  }

  // Clone the state to avoid mutation
  const newState = cloneBoardState(state);
  const board = newState.board;

  // Move the piece from -> to
  board[to.row][to.col] = { ...fromPiece };
  board[from.row][from.col] = null;

  // Handle en passant capture: remove the captured pawn
  if (move.enPassant) {
    // The captured pawn is on the same row as 'from', same col as 'to'
    const captureRow = from.row;
    const captureCol = to.col;
    board[captureRow][captureCol] = null;
  }

  // Handle castling: move the rook
  if (move.castling === 'kingside') {
    // King moved from e-file (col 4) to g-file (col 6)
    // Rook moves from h-file (col 7) to f-file (col 5)
    const rook = board[to.row][7];
    board[to.row][5] = rook;
    board[to.row][7] = null;
  } else if (move.castling === 'queenside') {
    // King moved from e-file (col 4) to c-file (col 2)
    // Rook moves from a-file (col 0) to d-file (col 3)
    const rook = board[to.row][0];
    board[to.row][3] = rook;
    board[to.row][0] = null;
  }

  // Handle promotion: replace pawn with queen
  if (move.promotion) {
    board[to.row][to.col] = {
      type: PieceType.Queen,
      color: fromPiece.color,
    };
  }

  // Update castling rights
  const cr = newState.castlingRights;

  // If king moves, remove all castling rights for that color
  if (fromPiece.type === PieceType.King) {
    if (fromPiece.color === Color.White) {
      cr.whiteKingside = false;
      cr.whiteQueenside = false;
    } else {
      cr.blackKingside = false;
      cr.blackQueenside = false;
    }
  }

  // If rook moves from starting position, remove relevant castling right
  if (fromPiece.type === PieceType.Rook) {
    // White rooks start at row 7
    if (from.row === 7 && from.col === 7) {
      cr.whiteKingside = false;
    }
    if (from.row === 7 && from.col === 0) {
      cr.whiteQueenside = false;
    }
    // Black rooks start at row 0
    if (from.row === 0 && from.col === 7) {
      cr.blackKingside = false;
    }
    if (from.row === 0 && from.col === 0) {
      cr.blackQueenside = false;
    }
  }

  // If a rook is captured on its starting square, remove castling right
  if (move.capture && !move.enPassant) {
    if (to.row === 7 && to.col === 7) {
      cr.whiteKingside = false;
    }
    if (to.row === 7 && to.col === 0) {
      cr.whiteQueenside = false;
    }
    if (to.row === 0 && to.col === 7) {
      cr.blackKingside = false;
    }
    if (to.row === 0 && to.col === 0) {
      cr.blackQueenside = false;
    }
  }

  // Update en passant target
  // Set if pawn moves two squares forward
  if (fromPiece.type === PieceType.Pawn && Math.abs(to.row - from.row) === 2) {
    // The en passant target square is the square behind the pawn (between from and to)
    const epRow = (from.row + to.row) / 2;
    const epCol = from.col;
    newState.enPassantTarget = { row: epRow, col: epCol };
  } else {
    newState.enPassantTarget = null;
  }

  // Toggle active color
  newState.activeColor = state.activeColor === Color.White ? Color.Black : Color.White;

  // moveHistory is preserved as-is (not modified by this function)

  return newState;
}