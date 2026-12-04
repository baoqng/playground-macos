// bloom-deps:
import { Board, Color, GameContext, Move, Piece, PieceType, Position, CastlingRights } from './types';
import { applyPromotion } from './specialMoves';

export interface ApplyMoveResult {
  board: Board;
  gameContext: GameContext;
}

export function cloneBoard(board: Board): Board {
  return board.map(row => row.map(cell => (cell ? { ...cell } : null)));
}

function cloneCastlingRights(rights: CastlingRights): CastlingRights {
  return { ...rights };
}

function cloneGameContext(ctx: GameContext): GameContext {
  return {
    currentTurn: ctx.currentTurn,
    castlingRights: cloneCastlingRights(ctx.castlingRights),
    enPassantTarget: ctx.enPassantTarget ? { ...ctx.enPassantTarget } : null,
    moveHistory: [...ctx.moveHistory],
  };
}

export function applyMove(board: Board, move: Move, gameContext: GameContext): ApplyMoveResult {
  if (!board || !move || !gameContext) {
    throw new TypeError('applyMove requires board, move, and gameContext');
  }

  const { from, to } = move;

  if (
    typeof from !== 'object' || from === null ||
    typeof from.row !== 'number' || typeof from.col !== 'number' ||
    typeof to !== 'object' || to === null ||
    typeof to.row !== 'number' || typeof to.col !== 'number'
  ) {
    throw new TypeError('move.from and move.to must be valid Position objects');
  }

  const newBoard = cloneBoard(board);
  const newContext = cloneGameContext(gameContext);

  const movingPiece = newBoard[from.row][from.col];

  if (!movingPiece) {
    throw new Error(`No piece at position (${from.row}, ${from.col})`);
  }

  // Reset en passant target — will be set if this is a double pawn push
  newContext.enPassantTarget = null;

  // Handle en passant capture: remove the captured pawn
  if (move.enPassant) {
    // The captured pawn is on the same row as 'from', same col as 'to'
    const capturedPawnRow = from.row;
    const capturedPawnCol = to.col;
    newBoard[capturedPawnRow][capturedPawnCol] = null;
  }

  // Handle castling: move the rook
  if (move.castling) {
    const rookRow = from.row; // King and rook start on same row
    if (move.castling === 'kingside') {
      // Rook moves from col 7 to col 5
      const rook = newBoard[rookRow][7];
      newBoard[rookRow][7] = null;
      newBoard[rookRow][5] = rook;
    } else if (move.castling === 'queenside') {
      // Rook moves from col 0 to col 3
      const rook = newBoard[rookRow][0];
      newBoard[rookRow][0] = null;
      newBoard[rookRow][3] = rook;
    }
  }

  // Move the piece
  newBoard[to.row][to.col] = movingPiece;
  newBoard[from.row][from.col] = null;

  // Handle pawn promotion — auto-queen
  if (movingPiece.type === PieceType.Pawn) {
    const promotionRow = movingPiece.color === Color.White ? 0 : 7;
    if (to.row === promotionRow) {
      // Auto-promote to queen
      newBoard[to.row][to.col] = {
        type: PieceType.Queen,
        color: movingPiece.color,
      };
    }

    // Set en passant target for double pawn push
    const startRow = movingPiece.color === Color.White ? 6 : 1;
    const direction = movingPiece.color === Color.White ? -1 : 1;
    if (from.row === startRow && to.row === startRow + 2 * direction) {
      newContext.enPassantTarget = {
        row: from.row + direction,
        col: from.col,
      };
    }
  }

  // Update castling rights based on what moved or was captured
  updateCastlingRights(newContext.castlingRights, from, to, movingPiece);

  // Switch turn
  newContext.currentTurn = newContext.currentTurn === Color.White ? Color.Black : Color.White;

  // Record move in history
  const recordedMove: Move = { ...move };
  if (
    movingPiece.type === PieceType.Pawn &&
    (to.row === 0 || to.row === 7)
  ) {
    recordedMove.promotion = PieceType.Queen;
  }
  newContext.moveHistory.push(recordedMove);

  return {
    board: newBoard,
    gameContext: newContext,
  };
}

function updateCastlingRights(
  rights: CastlingRights,
  from: Position,
  to: Position,
  movingPiece: Piece
): void {
  // If king moves, lose all castling rights for that color
  if (movingPiece.type === PieceType.King) {
    if (movingPiece.color === Color.White) {
      rights.whiteKingside = false;
      rights.whiteQueenside = false;
    } else {
      rights.blackKingside = false;
      rights.blackQueenside = false;
    }
  }

  // If a rook moves from its starting square, lose that castling right
  if (movingPiece.type === PieceType.Rook) {
    // White rooks start at row 7
    if (from.row === 7 && from.col === 7) {
      rights.whiteKingside = false;
    }
    if (from.row === 7 && from.col === 0) {
      rights.whiteQueenside = false;
    }
    // Black rooks start at row 0
    if (from.row === 0 && from.col === 7) {
      rights.blackKingside = false;
    }
    if (from.row === 0 && from.col === 0) {
      rights.blackQueenside = false;
    }
  }

  // If a rook is captured on its starting square, lose that castling right
  // to.row/col is the destination; check if it corresponds to a rook starting square
  if (to.row === 7 && to.col === 7) {
    rights.whiteKingside = false;
  }
  if (to.row === 7 && to.col === 0) {
    rights.whiteQueenside = false;
  }
  if (to.row === 0 && to.col === 7) {
    rights.blackKingside = false;
  }
  if (to.row === 0 && to.col === 0) {
    rights.blackQueenside = false;
  }
}