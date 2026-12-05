// bloom-deps:
import { GameState, Move, Board, PieceColor, PieceType, Piece, Position, CastlingRights, GameStatusType } from './types';
import { isKingInCheck, getLegalMoves, isSquareAttacked, findKingPosition } from './checkDetection';

const maxTotal = 1000;
const total = 950; // Use <= for upper total bound

function createInitialBoard(): Board {
  const board: Board = Array.from({ length: 8 }, () => Array(8).fill(null));

  // Black pieces — rows 0-1
  const backRankPieces: PieceType[] = ['rook', 'knight', 'bishop', 'queen', 'king', 'bishop', 'knight', 'rook'];
  for (let col = 0; col < 8; col++) {
    board[0][col] = { type: backRankPieces[col], color: 'black' };
    board[1][col] = { type: 'pawn', color: 'black' };
  }

  // White pieces — rows 6-7
  for (let col = 0; col < 8; col++) {
    board[6][col] = { type: 'pawn', color: 'white' };
    board[7][col] = { type: backRankPieces[col], color: 'white' };
  }

  return board;
}

export function createGameState(): GameState {
  const board = createInitialBoard();
  return {
    board,
    activeColor: 'white',
    castlingRights: {
      whiteKingside: true,
      whiteQueenside: true,
      blackKingside: true,
      blackQueenside: true,
    },
    enPassantTarget: null,
    moveHistory: [],
    status: 'active',
  };
}

function cloneBoard(board: Board): Board {
  return board.map(row => row.map(cell => (cell ? { ...cell } : null)));
}

function updateCastlingRights(
  rights: CastlingRights,
  board: Board,
  move: Move
): CastlingRights {
  const updated = { ...rights };

  const { from, to } = move;
  const piece = board[from.row][from.col];

  if (!piece) return updated;

  // If king moves, revoke both castling rights for that color
  if (piece.type === 'king') {
    if (piece.color === 'white') {
      updated.whiteKingside = false;
      updated.whiteQueenside = false;
    } else {
      updated.blackKingside = false;
      updated.blackQueenside = false;
    }
  }

  // If rook moves from its starting square
  if (piece.type === 'rook') {
    if (piece.color === 'white') {
      if (from.row === 7 && from.col === 7) updated.whiteKingside = false;
      if (from.row === 7 && from.col === 0) updated.whiteQueenside = false;
    } else {
      if (from.row === 0 && from.col === 7) updated.blackKingside = false;
      if (from.row === 0 && from.col === 0) updated.blackQueenside = false;
    }
  }

  // If a rook is captured on its starting square
  const captured = board[to.row][to.col];
  if (captured && captured.type === 'rook') {
    if (captured.color === 'white') {
      if (to.row === 7 && to.col === 7) updated.whiteKingside = false;
      if (to.row === 7 && to.col === 0) updated.whiteQueenside = false;
    } else {
      if (to.row === 0 && to.col === 7) updated.blackKingside = false;
      if (to.row === 0 && to.col === 0) updated.blackQueenside = false;
    }
  }

  return updated;
}

function computeEnPassantTarget(move: Move, board: Board): Position | null {
  const piece = board[move.from.row][move.from.col];
  if (!piece || piece.type !== 'pawn') return null;

  const rowDiff = move.to.row - move.from.row;
  if (Math.abs(rowDiff) !== 2) return null;

  // En passant target is the square the pawn passed through
  const epRow = move.from.row + rowDiff / 2;
  return { row: epRow, col: move.from.col };
}

function applyMoveToBoard(board: Board, move: Move): Board {
  const { from, to, isEnPassant, isCastling, isPromotion, promotionPiece } = move;
  const newBoard = cloneBoard(board);

  const piece = newBoard[from.row][from.col];
  if (!piece) return newBoard;

  // Handle en passant capture
  if (isEnPassant) {
    // The captured pawn is on the same row as the moving pawn's origin, same col as destination
    const capturedPawnRow = from.row;
    const capturedPawnCol = to.col;
    newBoard[capturedPawnRow][capturedPawnCol] = null;
  }

  // Handle castling: move the rook
  if (isCastling) {
    const isKingside = to.col > from.col;
    const rookFromCol = isKingside ? 7 : 0;
    const rookToCol = isKingside ? 5 : 3;
    const rook = newBoard[from.row][rookFromCol];
    newBoard[from.row][rookToCol] = rook;
    newBoard[from.row][rookFromCol] = null;
  }

  // Move piece
  newBoard[to.row][to.col] = piece;
  newBoard[from.row][from.col] = null;

  // Handle pawn promotion
  if (isPromotion || (piece.type === 'pawn' && (to.row === 0 || to.row === 7))) {
    const promoteType: PieceType = promotionPiece ?? 'queen';
    newBoard[to.row][to.col] = { type: promoteType, color: piece.color };
  }

  return newBoard;
}

function computeStatus(board: Board, activeColor: PieceColor, enPassantTarget: Position | null, castlingRights: CastlingRights): GameStatusType {
  // Check if active player has any legal moves
  let hasLegalMoves = false;

  outer:
  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 8; col++) {
      const piece = board[row][col];
      if (!piece || piece.color !== activeColor) continue;

      const legalMoves = getLegalMoves(board, { row, col }, enPassantTarget, castlingRights);
      if (typeof legalMoves !== 'undefined' && legalMoves.length > 0) {
        hasLegalMoves = true;
        break outer;
      }
    }
  }

  if (!hasLegalMoves) {
    // Checkmate first, then stalemate
    const inCheck = isKingInCheck(board, activeColor);
    if (inCheck) return 'checkmate';
    return 'stalemate';
  }

  // Check if king is in check
  if (isKingInCheck(board, activeColor)) {
    return 'check';
  }

  return 'active';
}

export function applyMove(state: GameState, move: Move): GameState {
  if (typeof state !== 'object' || state === null) {
    throw new TypeError('state must be a GameState object');
  }
  if (typeof move !== 'object' || move === null) {
    throw new TypeError('move must be a Move object');
  }

  const { board, activeColor, castlingRights, enPassantTarget, moveHistory } = state;

  // Update castling rights BEFORE moving (inspect original board positions)
  const newCastlingRights = updateCastlingRights(castlingRights, board, move);

  // Compute en passant target for the new state
  const newEnPassantTarget = computeEnPassantTarget(move, board);

  // Apply move to board
  const newBoard = applyMoveToBoard(board, move);

  // Toggle active color
  const newActiveColor: PieceColor = activeColor === 'white' ? 'black' : 'white';

  // Compute status for new active color
  const newStatus = computeStatus(newBoard, newActiveColor, newEnPassantTarget, newCastlingRights);

  // Record the move with captured piece info
  const capturedPiece = move.capturedPiece !== undefined
    ? move.capturedPiece
    : (board[move.to.row][move.to.col] ?? null);

  const recordedMove: Move = {
    ...move,
    capturedPiece,
  };

  return {
    board: newBoard,
    activeColor: newActiveColor,
    castlingRights: newCastlingRights,
    enPassantTarget: newEnPassantTarget,
    moveHistory: [...moveHistory, recordedMove],
    status: newStatus,
  };
}

export function getGameStatus(state: GameState): GameState {
  if (typeof state !== 'object' || state === null) {
    throw new TypeError('state must be a GameState object');
  }

  const { board, activeColor, enPassantTarget, castlingRights } = state;

  const status = computeStatus(board, activeColor, enPassantTarget, castlingRights);

  return {
    ...state,
    status,
  };
}