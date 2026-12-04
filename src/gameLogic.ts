// bloom-deps:
import { Board, Position, Move, GameState, Color, Piece, PieceType } from './types';
import { getPseudoLegalMoves } from './moveGeneration';
import { getEnPassantMoves, getCastlingMoves, applyPromotion } from './specialMoves';

export function isSquareAttacked(board: Board, pos: Position, byColor: Color): boolean {
  const { row, col } = pos;

  // Pawn attacks — special-case per required pattern
  // White pawns attack upward (from higher row index), Black pawns attack downward (from lower row index)
  // REQUIRED: Pawn attack source row: White = row+1, Black = row-1
  if (byColor === 'white') {
    const srcRow = row + 1;
    if (srcRow >= 0 && srcRow < 8) {
      for (const dc of [-1, 1]) {
        const srcCol = col + dc;
        if (srcCol >= 0 && srcCol < 8) {
          const piece = board[srcRow][srcCol];
          if (piece && piece.type === 'pawn' && piece.color === 'white') {
            return true;
          }
        }
      }
    }
  } else {
    const srcRow = row - 1;
    if (srcRow >= 0 && srcRow < 8) {
      for (const dc of [-1, 1]) {
        const srcCol = col + dc;
        if (srcCol >= 0 && srcCol < 8) {
          const piece = board[srcRow][srcCol];
          if (piece && piece.type === 'pawn' && piece.color === 'black') {
            return true;
          }
        }
      }
    }
  }

  // Knight attacks
  const knightDeltas = [[-2, -1], [-2, 1], [-1, -2], [-1, 2], [1, -2], [1, 2], [2, -1], [2, 1]];
  for (const [dr, dc] of knightDeltas) {
    const r = row + dr;
    const c = col + dc;
    if (r >= 0 && r < 8 && c >= 0 && c < 8) {
      const piece = board[r][c];
      if (piece && piece.type === 'knight' && piece.color === byColor) {
        return true;
      }
    }
  }

  // King attacks
  const kingDeltas = [[-1, -1], [-1, 0], [-1, 1], [0, -1], [0, 1], [1, -1], [1, 0], [1, 1]];
  for (const [dr, dc] of kingDeltas) {
    const r = row + dr;
    const c = col + dc;
    if (r >= 0 && r < 8 && c >= 0 && c < 8) {
      const piece = board[r][c];
      if (piece && piece.type === 'king' && piece.color === byColor) {
        return true;
      }
    }
  }

  // Rook / Queen (straight lines)
  const straightDirs = [[-1, 0], [1, 0], [0, -1], [0, 1]];
  for (const [dr, dc] of straightDirs) {
    let r = row + dr;
    let c = col + dc;
    while (r >= 0 && r < 8 && c >= 0 && c < 8) {
      const piece = board[r][c];
      if (piece) {
        if (piece.color === byColor && (piece.type === 'rook' || piece.type === 'queen')) {
          return true;
        }
        break;
      }
      r += dr;
      c += dc;
    }
  }

  // Bishop / Queen (diagonals)
  const diagDirs = [[-1, -1], [-1, 1], [1, -1], [1, 1]];
  for (const [dr, dc] of diagDirs) {
    let r = row + dr;
    let c = col + dc;
    while (r >= 0 && r < 8 && c >= 0 && c < 8) {
      const piece = board[r][c];
      if (piece) {
        if (piece.color === byColor && (piece.type === 'bishop' || piece.type === 'queen')) {
          return true;
        }
        break;
      }
      r += dr;
      c += dc;
    }
  }

  return false;
}

export function isKingInCheck(board: Board, color: Color): boolean {
  // Find the king
  let kingPos: Position | null = null;
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const piece = board[r][c];
      if (piece && piece.type === 'king' && piece.color === color) {
        kingPos = { row: r, col: c };
        break;
      }
    }
    if (kingPos) break;
  }

  // REQUIRED: Return false (not true) when king is not found after simulated move
  if (!kingPos) {
    return false;
  }

  const opponentColor: Color = color === 'white' ? 'black' : 'white';
  return isSquareAttacked(board, kingPos, opponentColor);
}

function cloneBoard(board: Board): Board {
  return board.map(row => row.map(cell => cell ? { ...cell } : null));
}

function cloneCastlingRights(rights: GameState['castlingRights']): GameState['castlingRights'] {
  return { ...rights };
}

export function applyMove(state: GameState, move: Move): GameState {
  const { board, castlingRights, moveHistory } = state;
  const { from, to, isEnPassant, isCastling, castlingRookFrom, castlingRookTo } = move;

  const newBoard = cloneBoard(board);
  const newCastlingRights = cloneCastlingRights(castlingRights);

  const movingPiece = newBoard[from.row][from.col];
  if (!movingPiece) {
    throw new Error(`No piece at source position (${from.row}, ${from.col})`);
  }

  // Capture the piece at destination (for move record)
  const capturedPiece = newBoard[to.row][to.col];

  // Move the piece
  newBoard[to.row][to.col] = movingPiece;
  newBoard[from.row][from.col] = null;

  // Handle en passant capture
  if (isEnPassant) {
    // The captured pawn is on the same row as the moving pawn's origin, same col as destination
    const capturedPawnRow = from.row;
    const capturedPawnCol = to.col;
    newBoard[capturedPawnRow][capturedPawnCol] = null;
  }

  // Handle castling: move the rook
  if (isCastling && castlingRookFrom && castlingRookTo) {
    const rook = newBoard[castlingRookFrom.row][castlingRookFrom.col];
    if (rook) {
      newBoard[castlingRookTo.row][castlingRookTo.col] = rook;
      newBoard[castlingRookFrom.row][castlingRookFrom.col] = null;
    }
  }

  // Handle promotion — apply immediately (CONVENTION)
  let finalBoard = newBoard;
  const isPromotion = movingPiece.type === 'pawn' &&
    ((movingPiece.color === 'white' && to.row === 0) ||
     (movingPiece.color === 'black' && to.row === 7));

  if (isPromotion) {
    const promotionMove: Move = {
      ...move,
      isPromotion: true,
      promotionPiece: move.promotionPiece ?? 'queen',
    };
    finalBoard = applyPromotion(newBoard, promotionMove);
  }

  // Update castling rights
  // If king moves, lose all castling rights for that color
  if (movingPiece.type === 'king') {
    if (movingPiece.color === 'white') {
      newCastlingRights.whiteKingside = false;
      newCastlingRights.whiteQueenside = false;
    } else {
      newCastlingRights.blackKingside = false;
      newCastlingRights.blackQueenside = false;
    }
  }

  // If rook moves from its starting square, lose that castling right
  if (movingPiece.type === 'rook') {
    if (movingPiece.color === 'white') {
      if (from.row === 7 && from.col === 7) newCastlingRights.whiteKingside = false;
      if (from.row === 7 && from.col === 0) newCastlingRights.whiteQueenside = false;
    } else {
      if (from.row === 0 && from.col === 7) newCastlingRights.blackKingside = false;
      if (from.row === 0 && from.col === 0) newCastlingRights.blackQueenside = false;
    }
  }

  // If a rook is captured on its starting square, lose that castling right
  if (capturedPiece && capturedPiece.type === 'rook') {
    if (capturedPiece.color === 'white') {
      if (to.row === 7 && to.col === 7) newCastlingRights.whiteKingside = false;
      if (to.row === 7 && to.col === 0) newCastlingRights.whiteQueenside = false;
    } else {
      if (to.row === 0 && to.col === 7) newCastlingRights.blackKingside = false;
      if (to.row === 0 && to.col === 0) newCastlingRights.blackQueenside = false;
    }
  }

  // Update en passant target
  let newEnPassantTarget: Position | null = null;
  if (movingPiece.type === 'pawn') {
    // Double pawn push
    if (movingPiece.color === 'white' && from.row === 6 && to.row === 4) {
      newEnPassantTarget = { row: 5, col: from.col };
    } else if (movingPiece.color === 'black' && from.row === 1 && to.row === 3) {
      newEnPassantTarget = { row: 2, col: from.col };
    }
  }

  const nextColor: Color = state.activeColor === 'white' ? 'black' : 'white';

  const newMove: Move = {
    ...move,
    capturedPiece: capturedPiece ?? null,
    isPromotion: isPromotion || move.isPromotion,
    promotionPiece: isPromotion ? (move.promotionPiece ?? 'queen') : move.promotionPiece,
  };

  const newState: GameState = {
    board: finalBoard,
    activeColor: nextColor,
    castlingRights: newCastlingRights,
    enPassantTarget: newEnPassantTarget,
    moveHistory: [...moveHistory, newMove],
    status: 'active', // Will be updated by game controller
  };

  return newState;
}

function simulateMove(board: Board, move: Move): Board {
  const { from, to, isEnPassant, isCastling, castlingRookFrom, castlingRookTo } = move;
  const newBoard = cloneBoard(board);

  const movingPiece = newBoard[from.row][from.col];
  if (!movingPiece) return newBoard;

  newBoard[to.row][to.col] = movingPiece;
  newBoard[from.row][from.col] = null;

  if (isEnPassant) {
    const capturedPawnRow = from.row;
    const capturedPawnCol = to.col;
    newBoard[capturedPawnRow][capturedPawnCol] = null;
  }

  if (isCastling && castlingRookFrom && castlingRookTo) {
    const rook = newBoard[castlingRookFrom.row][castlingRookFrom.col];
    if (rook) {
      newBoard[castlingRookTo.row][castlingRookTo.col] = rook;
      newBoard[castlingRookFrom.row][castlingRookFrom.col] = null;
    }
  }

  // Apply promotion immediately
  if (movingPiece.type === 'pawn') {
    if ((movingPiece.color === 'white' && to.row === 0) ||
        (movingPiece.color === 'black' && to.row === 7)) {
      const promotionMove: Move = {
        ...move,
        isPromotion: true,
        promotionPiece: move.promotionPiece ?? 'queen',
      };
      return applyPromotion(newBoard, promotionMove);
    }
  }

  return newBoard;
}

export function getLegalMoves(state: GameState, position: Position): Move[] {
  const { board, activeColor, enPassantTarget } = state;
  const piece = board[position.row][position.col];

  if (!piece) return [];

  // REQUIRED: Guard — reject moves where piece color !== currentTurn
  if (piece.color !== activeColor) return [];

  // Get pseudo-legal moves
  const pseudoLegal = getPseudoLegalMoves(board, position);

  // Get en passant moves
  const enPassant = getEnPassantMoves(board, position, enPassantTarget, activeColor);

  // Get castling moves
  const castling = getCastlingMoves(state, isSquareAttacked);

  const allMoves = [...pseudoLegal, ...enPassant, ...castling];

  // Filter to only moves from the given position (castling returns all castling moves)
  const movesFromPosition = allMoves.filter(
    m => m.from.row === position.row && m.from.col === position.col
  );

  // Filter out moves that leave own king in check
  const legal = movesFromPosition.filter(move => {
    const boardAfter = simulateMove(board, move);
    return !isKingInCheck(boardAfter, piece.color);
  });

  return legal;
}

export function getAllLegalMoves(state: GameState, color: Color): Move[] {
  const { board } = state;
  const allMoves: Move[] = [];

  // We need to temporarily set activeColor to color to get moves for that color
  const stateForColor: GameState = {
    ...state,
    activeColor: color,
  };

  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const piece = board[r][c];
      if (piece && piece.color === color) {
        const moves = getLegalMoves(stateForColor, { row: r, col: c });
        allMoves.push(...moves);
      }
    }
  }

  return allMoves;
}