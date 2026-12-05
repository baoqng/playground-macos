// bloom-deps:
import { GameState, Move, Board, Piece, Position, Color, PieceType, CastlingRights, GameStatus } from './types';
import { getLegalMoves, getGameStatus } from './legalMoves';
import { createInitialBoard } from './types';

function cloneBoard(board: Board): Board {
  return board.map(row => row.map(cell => (cell ? { ...cell } : null)));
}

function cloneCastlingRights(rights: CastlingRights): CastlingRights {
  return { ...rights };
}

export function applyMove(gameState: GameState, move: Move): GameState {
  if (typeof gameState !== 'object' || gameState === null) {
    throw new TypeError('gameState must be a non-null object');
  }
  if (typeof move !== 'object' || move === null) {
    throw new TypeError('move must be a non-null object');
  }
  if (typeof move.from !== 'object' || move.from === null) {
    throw new TypeError('move.from must be a non-null object');
  }
  if (typeof move.to !== 'object' || move.to === null) {
    throw new TypeError('move.to must be a non-null object');
  }

  const { from, to } = move;
  const { row: fromRow, col: fromCol } = from;
  const { row: toRow, col: toCol } = to;

  const newBoard = cloneBoard(gameState.board);
  const newCastlingRights = cloneCastlingRights(gameState.castlingRights);
  let newEnPassantTarget: Position | null = null;

  const movingPiece = newBoard[fromRow][fromCol];
  if (!movingPiece) {
    throw new Error('No piece at the source square');
  }

  // Guard: piece color must match active turn
  if (movingPiece.color !== gameState.activeColor) {
    throw new Error('Cannot move a piece that does not belong to the active player');
  }

  // Handle castling: move the rook
  if (move.isCastling) {
    const isKingside = toCol > fromCol;
    if (isKingside) {
      const rookFromCol = 7;
      const rookToCol = 5;
      const rook = newBoard[fromRow][rookFromCol];
      newBoard[fromRow][rookToCol] = rook;
      newBoard[fromRow][rookFromCol] = null;
    } else {
      const rookFromCol = 0;
      const rookToCol = 3;
      const rook = newBoard[fromRow][rookFromCol];
      newBoard[fromRow][rookToCol] = rook;
      newBoard[fromRow][rookFromCol] = null;
    }
  }

  // Handle en passant capture: remove the captured pawn
  if (move.isEnPassant) {
    // The captured pawn is on the same row as the moving pawn's origin, same col as destination
    // Per convention: row 0 = rank 8 (black back rank), row 7 = rank 1 (white back rank)
    // White pawns move up (decreasing row), black pawns move down (increasing row)
    // En passant captured pawn is on the same row as the moving pawn (fromRow), at toCol
    newBoard[fromRow][toCol] = null;
  }

  // Move the piece
  newBoard[toRow][toCol] = movingPiece;
  newBoard[fromRow][fromCol] = null;

  // Pawn promotion: auto-promote to queen if no promotion specified
  if (movingPiece.type === 'pawn') {
    const promotionRow = movingPiece.color === 'white' ? 0 : 7;
    if (toRow === promotionRow) {
      const promotionType: PieceType = move.promotion ?? 'queen';
      newBoard[toRow][toCol] = { type: promotionType, color: movingPiece.color };
    }

    // Set en passant target for double pawn push
    const startRow = movingPiece.color === 'white' ? 6 : 1;
    if (fromRow === startRow && Math.abs(toRow - fromRow) === 2) {
      // En passant target is the square the pawn passed through
      const epRow = movingPiece.color === 'white' ? fromRow - 1 : fromRow + 1;
      newEnPassantTarget = { row: epRow, col: fromCol };
    }
  }

  // Update castling rights when king moves
  if (movingPiece.type === 'king') {
    if (movingPiece.color === 'white') {
      newCastlingRights.whiteKingside = false;
      newCastlingRights.whiteQueenside = false;
    } else {
      newCastlingRights.blackKingside = false;
      newCastlingRights.blackQueenside = false;
    }
  }

  // Update castling rights when rook moves
  if (movingPiece.type === 'rook') {
    // White rooks start at row 7
    if (movingPiece.color === 'white') {
      if (fromRow === 7 && fromCol === 7) {
        newCastlingRights.whiteKingside = false;
      } else if (fromRow === 7 && fromCol === 0) {
        newCastlingRights.whiteQueenside = false;
      }
    } else {
      // Black rooks start at row 0
      if (fromRow === 0 && fromCol === 7) {
        newCastlingRights.blackKingside = false;
      } else if (fromRow === 0 && fromCol === 0) {
        newCastlingRights.blackQueenside = false;
      }
    }
  }

  // Update castling rights if a rook is captured on its starting square
  const capturedPiece = gameState.board[toRow][toCol];
  if (capturedPiece && capturedPiece.type === 'rook') {
    if (capturedPiece.color === 'white') {
      if (toRow === 7 && toCol === 7) {
        newCastlingRights.whiteKingside = false;
      } else if (toRow === 7 && toCol === 0) {
        newCastlingRights.whiteQueenside = false;
      }
    } else {
      if (toRow === 0 && toCol === 7) {
        newCastlingRights.blackKingside = false;
      } else if (toRow === 0 && toCol === 0) {
        newCastlingRights.blackQueenside = false;
      }
    }
  }

  // Toggle active color
  const newActiveColor: Color = gameState.activeColor === 'white' ? 'black' : 'white';

  // Build new move history
  const newMoveHistory = [...gameState.moveHistory, move];

  // Build intermediate state to compute game status
  const intermediateState: GameState = {
    board: newBoard,
    activeColor: newActiveColor,
    castlingRights: newCastlingRights,
    enPassantTarget: newEnPassantTarget,
    moveHistory: newMoveHistory,
    status: 'playing',
  };

  // Compute new game status
  const newStatus: GameStatus = getGameStatus(intermediateState);

  const newState: GameState = {
    board: newBoard,
    activeColor: newActiveColor,
    castlingRights: newCastlingRights,
    enPassantTarget: newEnPassantTarget,
    moveHistory: newMoveHistory,
    status: newStatus,
  };

  return newState;
}

export function createGame(): GameState {
  const board = createInitialBoard();
  const castlingRights: CastlingRights = {
    whiteKingside: true,
    whiteQueenside: true,
    blackKingside: true,
    blackQueenside: true,
  };

  const initialState: GameState = {
    board,
    activeColor: 'white',
    castlingRights,
    enPassantTarget: null,
    moveHistory: [],
    status: 'playing',
  };

  return initialState;
}