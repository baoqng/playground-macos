// bloom-deps:
import {
  GameState,
  Move,
  Board,
  Piece,
  PieceType,
  Color,
  CastlingRights,
  Position,
  GameStatus,
} from './types';

function cloneBoard(board: Board): Board {
  return board.map((row) => row.map((cell) => (cell ? { ...cell } : null)));
}

function cloneCastlingRights(rights: CastlingRights): CastlingRights {
  return { ...rights };
}

export function applyMove(state: GameState, move: Move): GameState {
  if (typeof state !== 'object' || state === null) {
    throw new TypeError('state must be a non-null object');
  }
  if (typeof move !== 'object' || move === null) {
    throw new TypeError('move must be a non-null object');
  }
  if (
    typeof move.from !== 'object' ||
    move.from === null ||
    typeof move.from.row !== 'number' ||
    typeof move.from.col !== 'number'
  ) {
    throw new TypeError('move.from must be a Position with numeric row and col');
  }
  if (
    typeof move.to !== 'object' ||
    move.to === null ||
    typeof move.to.row !== 'number' ||
    typeof move.to.col !== 'number'
  ) {
    throw new TypeError('move.to must be a Position with numeric row and col');
  }

  const { from, to } = move;
  const newBoard = cloneBoard(state.board);
  const newCastlingRights = cloneCastlingRights(state.castlingRights);
  let newEnPassantTarget: Position | null = null;

  const piece = newBoard[from.row][from.col];
  if (piece === null || piece === undefined) {
    throw new Error('No piece at the source position');
  }

  // Handle castling
  if (move.isCastling) {
    // Move king
    newBoard[to.row][to.col] = piece;
    newBoard[from.row][from.col] = null;

    // Determine rook positions and move rook
    const isKingside = to.col > from.col;
    if (isKingside) {
      const rookFromCol = 7;
      const rookToCol = to.col - 1;
      const rook = newBoard[from.row][rookFromCol];
      if (rook !== null && rook !== undefined) {
        newBoard[from.row][rookToCol] = rook;
        newBoard[from.row][rookFromCol] = null;
      }
    } else {
      const rookFromCol = 0;
      const rookToCol = to.col + 1;
      const rook = newBoard[from.row][rookFromCol];
      if (rook !== null && rook !== undefined) {
        newBoard[from.row][rookToCol] = rook;
        newBoard[from.row][rookFromCol] = null;
      }
    }

    // Update castling rights for the castling color
    if (piece.color === Color.White) {
      newCastlingRights.whiteKingside = false;
      newCastlingRights.whiteQueenside = false;
    } else {
      newCastlingRights.blackKingside = false;
      newCastlingRights.blackQueenside = false;
    }
  } else if (move.isEnPassant) {
    // Move pawn
    newBoard[to.row][to.col] = piece;
    newBoard[from.row][from.col] = null;

    // Remove the captured pawn
    // The captured pawn is on the same row as 'from', at the column of 'to'
    newBoard[from.row][to.col] = null;
  } else {
    // Standard move or capture
    newBoard[to.row][to.col] = piece;
    newBoard[from.row][from.col] = null;

    // Handle pawn promotion
    if (piece.type === PieceType.Pawn) {
      const promotionRow = piece.color === Color.White ? 0 : 7;
      if (to.row === promotionRow) {
        const promotionType = move.promotion ?? PieceType.Queen;
        newBoard[to.row][to.col] = { type: promotionType, color: piece.color };
      }
    }
  }

  // Set en passant target if pawn double-advanced
  if (
    piece.type === PieceType.Pawn &&
    !move.isCastling &&
    !move.isEnPassant
  ) {
    const rowDiff = Math.abs(to.row - from.row);
    if (rowDiff === 2) {
      // En passant target is the square the pawn passed through
      const epRow = (from.row + to.row) / 2;
      newEnPassantTarget = { row: epRow, col: from.col };
    }
  }

  // Update castling rights based on king or rook moves
  if (!move.isCastling) {
    if (piece.type === PieceType.King) {
      if (piece.color === Color.White) {
        newCastlingRights.whiteKingside = false;
        newCastlingRights.whiteQueenside = false;
      } else {
        newCastlingRights.blackKingside = false;
        newCastlingRights.blackQueenside = false;
      }
    } else if (piece.type === PieceType.Rook) {
      // White rooks start at row 7
      if (piece.color === Color.White) {
        if (from.row === 7 && from.col === 7) {
          newCastlingRights.whiteKingside = false;
        } else if (from.row === 7 && from.col === 0) {
          newCastlingRights.whiteQueenside = false;
        }
      } else {
        // Black rooks start at row 0
        if (from.row === 0 && from.col === 7) {
          newCastlingRights.blackKingside = false;
        } else if (from.row === 0 && from.col === 0) {
          newCastlingRights.blackQueenside = false;
        }
      }
    }

    // Also revoke castling rights if a rook is captured on its starting square
    const targetPiece = state.board[to.row][to.col];
    if (
      targetPiece !== null &&
      targetPiece !== undefined &&
      targetPiece.type === PieceType.Rook
    ) {
      if (targetPiece.color === Color.White) {
        if (to.row === 7 && to.col === 7) {
          newCastlingRights.whiteKingside = false;
        } else if (to.row === 7 && to.col === 0) {
          newCastlingRights.whiteQueenside = false;
        }
      } else {
        if (to.row === 0 && to.col === 7) {
          newCastlingRights.blackKingside = false;
        } else if (to.row === 0 && to.col === 0) {
          newCastlingRights.blackQueenside = false;
        }
      }
    }
  }

  // Switch turn
  const newTurn = state.turn === Color.White ? Color.Black : Color.White;

  // Build new move history
  const newMoveHistory = [...state.moveHistory, move];

  const newState: GameState = {
    board: newBoard,
    turn: newTurn,
    castlingRights: newCastlingRights,
    enPassantTarget: newEnPassantTarget,
    moveHistory: newMoveHistory,
    status: GameStatus.Normal,
  };

  return newState;
}