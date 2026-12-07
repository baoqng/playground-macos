// bloom-deps:
import { GameState, Move, Piece, PieceType, Color, CastlingRights } from '../types';

function cloneBoard(board: (Piece | null)[][]): (Piece | null)[][] {
  return board.map(row => row.map(cell => (cell ? { ...cell } : null)));
}

export function applyMove(gameState: GameState, move: Move): GameState {
  const newBoard = cloneBoard(gameState.board);
  const { from, to } = move;

  const movingPiece = newBoard[from.row][from.col];
  if (!movingPiece) {
    throw new Error(`No piece at source position (${from.row}, ${from.col})`);
  }

  let newEnPassantTarget: typeof gameState.enPassantTarget = null;
  let newCastlingRights: CastlingRights = { ...gameState.castlingRights };

  // Handle en passant capture
  if (move.isEnPassant && movingPiece.type === 'pawn') {
    // The captured pawn is on the same row as the moving pawn's origin, same col as destination
    const capturedPawnRow = from.row;
    const capturedPawnCol = to.col;
    newBoard[capturedPawnRow][capturedPawnCol] = null;
  }

  // Handle castling: move the rook as well
  if (move.isCastling && movingPiece.type === 'king') {
    const row = from.row;
    // Kingside: king moves from col 4 to col 6
    if (to.col === 6) {
      // Move rook from col 7 to col 5
      const rook = newBoard[row][7];
      newBoard[row][5] = rook;
      newBoard[row][7] = null;
    }
    // Queenside: king moves from col 4 to col 2
    if (to.col === 2) {
      // Move rook from col 0 to col 3
      const rook = newBoard[row][0];
      newBoard[row][3] = rook;
      newBoard[row][0] = null;
    }
  }

  // Move the piece
  newBoard[to.row][to.col] = { ...movingPiece };
  newBoard[from.row][from.col] = null;

  // Pawn promotion
  if (movingPiece.type === 'pawn') {
    const promotionRow = movingPiece.color === 'white' ? 0 : 7;
    if (to.row === promotionRow) {
      const promotionType: PieceType = move.promotion ?? 'queen';
      newBoard[to.row][to.col] = { type: promotionType, color: movingPiece.color };
    }

    // Set en passant target if pawn moved two squares
    const rowDiff = Math.abs(to.row - from.row);
    if (rowDiff === 2) {
      // En passant target is the square the pawn passed through
      const epRow = (from.row + to.row) / 2;
      newEnPassantTarget = { row: epRow, col: from.col };
    }
  }

  // Update castling rights based on piece moved or captured

  // If king moves, lose all castling rights for that color
  if (movingPiece.type === 'king') {
    if (movingPiece.color === 'white') {
      newCastlingRights = {
        ...newCastlingRights,
        whiteKingside: false,
        whiteQueenside: false,
      };
    } else {
      newCastlingRights = {
        ...newCastlingRights,
        blackKingside: false,
        blackQueenside: false,
      };
    }
  }

  // If a rook moves, lose the corresponding castling right
  if (movingPiece.type === 'rook') {
    if (movingPiece.color === 'white') {
      // White rooks start at row 7
      if (from.row === 7 && from.col === 7) {
        newCastlingRights = { ...newCastlingRights, whiteKingside: false };
      }
      if (from.row === 7 && from.col === 0) {
        newCastlingRights = { ...newCastlingRights, whiteQueenside: false };
      }
    } else {
      // Black rooks start at row 0
      if (from.row === 0 && from.col === 7) {
        newCastlingRights = { ...newCastlingRights, blackKingside: false };
      }
      if (from.row === 0 && from.col === 0) {
        newCastlingRights = { ...newCastlingRights, blackQueenside: false };
      }
    }
  }

  // If a rook is captured, lose the corresponding castling right
  // Check destination for captured piece (already overwritten, so check original)
  // We need to check the original board for captured rooks
  const capturedPiece = gameState.board[to.row][to.col];
  if (capturedPiece && capturedPiece.type === 'rook') {
    if (capturedPiece.color === 'white') {
      if (to.row === 7 && to.col === 7) {
        newCastlingRights = { ...newCastlingRights, whiteKingside: false };
      }
      if (to.row === 7 && to.col === 0) {
        newCastlingRights = { ...newCastlingRights, whiteQueenside: false };
      }
    } else {
      if (to.row === 0 && to.col === 7) {
        newCastlingRights = { ...newCastlingRights, blackKingside: false };
      }
      if (to.row === 0 && to.col === 0) {
        newCastlingRights = { ...newCastlingRights, blackQueenside: false };
      }
    }
  }

  const nextTurn: Color = gameState.currentTurn === 'white' ? 'black' : 'white';

  return {
    board: newBoard,
    currentTurn: nextTurn,
    castlingRights: newCastlingRights,
    enPassantTarget: newEnPassantTarget,
    status: 'playing',
  };
}