// bloom-deps:
import { GameState, Position, Move, Color, Board, Piece, PieceType } from './types';
import { getRawMoves } from './moveGeneration';
import { isKingInCheck, findKingPosition } from './checkDetection';
import { getCastlingMoves, getEnPassantMoves, isPromotionMove } from './specialMoves';

function cloneBoard(board: Board): Board {
  return board.map(row => row.map(square => (square ? { ...square } : null)));
}

function cloneGameState(gameState: GameState): GameState {
  return {
    board: cloneBoard(gameState.board),
    activeColor: gameState.activeColor,
    castlingRights: { ...gameState.castlingRights },
    enPassantTarget: gameState.enPassantTarget ? { ...gameState.enPassantTarget } : null,
    moveHistory: gameState.moveHistory.map(m => ({ ...m })),
  };
}

function simulateMoveOnBoard(board: Board, from: Position, to: Position): Board {
  const newBoard = cloneBoard(board);
  const piece = newBoard[from.row][from.col];
  newBoard[to.row][to.col] = piece;
  newBoard[from.row][from.col] = null;
  return newBoard;
}

function wouldLeaveKingInCheck(gameState: GameState, from: Position, to: Position, move?: Move): boolean {
  const piece = gameState.board[from.row][from.col];
  if (!piece) return false;

  let newBoard = simulateMoveOnBoard(gameState.board, from, to);

  // Handle en passant capture removal
  if (move && move.isEnPassant && gameState.enPassantTarget) {
    const captureRow = piece.color === 'white' ? to.row + 1 : to.row - 1;
    newBoard[captureRow][to.col] = null;
  }

  const kingPos = findKingPosition(newBoard, piece.color);
  if (!kingPos) return false;

  return isKingInCheck(newBoard, piece.color);
}

function isKingInCheckOnBoard(board: Board, color: Color): boolean {
  return isKingInCheck(board, color);
}

export function getLegalMoves(gameState: GameState, position: Position): Move[] {
  if (typeof gameState !== 'object' || gameState === null) {
    throw new TypeError('gameState must be a non-null object');
  }
  if (typeof position !== 'object' || position === null) {
    throw new TypeError('position must be a non-null object');
  }

  const { board, activeColor, enPassantTarget } = gameState;
  const piece = board[position.row][position.col];

  if (!piece) return [];
  if (piece.color !== activeColor) return [];

  const rawTargets = getRawMoves(board, position);

  const rawMoves: Move[] = rawTargets.map(to => {
    const capturedPiece = board[to.row][to.col] ?? undefined;
    const moveObj: Move = {
      from: { ...position },
      to: { ...to },
    };
    if (capturedPiece) {
      moveObj.capturedPiece = capturedPiece;
    }
    if (isPromotionMove(piece, to.row)) {
      moveObj.isPromotion = true;
      moveObj.promotionPiece = 'queen';
    }
    return moveObj;
  });

  // Add en passant moves
  const epMoves = getEnPassantMoves(board, position, enPassantTarget);

  // Add castling moves
  const castlingMoves = piece.type === 'king' ? getCastlingMoves(gameState) : [];

  const allMoves: Move[] = [...rawMoves, ...epMoves, ...castlingMoves];

  // Filter moves that would leave king in check
  const legalMoves = allMoves.filter(move => {
    if (move.isCastling) {
      // For castling, the intermediate square check is handled in getCastlingMoves
      // We still need to verify the king doesn't end up in check
      const newBoard = simulateMoveOnBoard(board, move.from, move.to);
      return !isKingInCheckOnBoard(newBoard, piece.color);
    }

    if (move.isEnPassant) {
      const newBoard = simulateMoveOnBoard(board, move.from, move.to);
      // Remove captured pawn
      const captureRow = piece.color === 'white' ? move.to.row + 1 : move.to.row - 1;
      newBoard[captureRow][move.to.col] = null;
      return !isKingInCheckOnBoard(newBoard, piece.color);
    }

    const newBoard = simulateMoveOnBoard(board, move.from, move.to);
    return !isKingInCheckOnBoard(newBoard, piece.color);
  });

  return legalMoves;
}

export function applyMove(gameState: GameState, from: Position, to: Position): GameState {
  if (typeof gameState !== 'object' || gameState === null) {
    throw new TypeError('gameState must be a non-null object');
  }
  if (typeof from !== 'object' || from === null) {
    throw new TypeError('from must be a non-null object');
  }
  if (typeof to !== 'object' || to === null) {
    throw new TypeError('to must be a non-null object');
  }

  const piece = gameState.board[from.row][from.col];
  if (!piece) {
    throw new Error('No piece at the source position');
  }
  if (piece.color !== gameState.activeColor) {
    throw new Error('It is not this color\'s turn');
  }

  const legalMoves = getLegalMoves(gameState, from);
  const matchingMove = legalMoves.find(
    m => m.to.row === to.row && m.to.col === to.col
  );

  if (!matchingMove) {
    throw new Error('Illegal move');
  }

  const newState = cloneGameState(gameState);
  const newBoard = newState.board;

  // Execute the move
  newBoard[to.row][to.col] = { ...piece };
  newBoard[from.row][from.col] = null;

  // Handle castling rook movement
  if (matchingMove.isCastling) {
    const isKingside = to.col > from.col;
    const rookFromCol = isKingside ? 7 : 0;
    const rookToCol = isKingside ? to.col - 1 : to.col + 1;
    const rook = newBoard[from.row][rookFromCol];
    if (rook) {
      newBoard[from.row][rookToCol] = { ...rook };
      newBoard[from.row][rookFromCol] = null;
    }
  }

  // Handle en passant capture removal
  if (matchingMove.isEnPassant) {
    const captureRow = piece.color === 'white' ? to.row + 1 : to.row - 1;
    newBoard[captureRow][to.col] = null;
  }

  // Handle pawn promotion (auto-promote to queen)
  if (matchingMove.isPromotion || isPromotionMove(piece, to.row)) {
    newBoard[to.row][to.col] = { type: 'queen' as PieceType, color: piece.color };
  }

  // Update castling rights
  const cr = newState.castlingRights;

  // King moves
  if (piece.type === 'king') {
    if (piece.color === 'white') {
      cr.whiteKingside = false;
      cr.whiteQueenside = false;
    } else {
      cr.blackKingside = false;
      cr.blackQueenside = false;
    }
  }

  // Rook moves or captures
  if (piece.type === 'rook') {
    if (piece.color === 'white') {
      if (from.row === 7 && from.col === 7) cr.whiteKingside = false;
      if (from.row === 7 && from.col === 0) cr.whiteQueenside = false;
    } else {
      if (from.row === 0 && from.col === 7) cr.blackKingside = false;
      if (from.row === 0 && from.col === 0) cr.blackQueenside = false;
    }
  }

  // If a rook is captured, update castling rights
  const capturedPiece = gameState.board[to.row][to.col];
  if (capturedPiece && capturedPiece.type === 'rook') {
    if (capturedPiece.color === 'white') {
      if (to.row === 7 && to.col === 7) cr.whiteKingside = false;
      if (to.row === 7 && to.col === 0) cr.whiteQueenside = false;
    } else {
      if (to.row === 0 && to.col === 7) cr.blackKingside = false;
      if (to.row === 0 && to.col === 0) cr.blackQueenside = false;
    }
  }

  // Set en passant target
  newState.enPassantTarget = null;
  if (piece.type === 'pawn') {
    const rowDiff = Math.abs(to.row - from.row);
    if (rowDiff === 2) {
      // Double pawn push — set en passant target to the square the pawn passed through
      const epRow = piece.color === 'white' ? from.row - 1 : from.row + 1;
      newState.enPassantTarget = { row: epRow, col: from.col };
    }
  }

  // Build the applied move record
  const appliedMove: Move = {
    from: { ...from },
    to: { ...to },
  };
  if (capturedPiece) appliedMove.capturedPiece = capturedPiece;
  if (matchingMove.isCastling) appliedMove.isCastling = true;
  if (matchingMove.isEnPassant) appliedMove.isEnPassant = true;
  if (matchingMove.isPromotion || isPromotionMove(piece, to.row)) {
    appliedMove.isPromotion = true;
    appliedMove.promotionPiece = 'queen';
  }

  newState.moveHistory = [...newState.moveHistory, appliedMove];

  // Switch active color
  newState.activeColor = piece.color === 'white' ? 'black' : 'white';

  return newState;
}

export function getAllLegalMoves(gameState: GameState, color: Color): Move[] {
  if (typeof gameState !== 'object' || gameState === null) {
    throw new TypeError('gameState must be a non-null object');
  }
  if (color !== 'white' && color !== 'black') {
    throw new TypeError('color must be "white" or "black"');
  }

  const allMoves: Move[] = [];

  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 8; col++) {
      const piece = gameState.board[row][col];
      if (piece && piece.color === color) {
        const position: Position = { row, col };
        // Temporarily set activeColor to allow getLegalMoves to work
        const tempState: GameState = {
          ...gameState,
          activeColor: color,
        };
        try {
          const moves = getLegalMoves(tempState, position);
          allMoves.push(...moves);
        } catch (err) {
          // Log and rethrow unexpected errors; skip only if piece has no moves
          if (err instanceof TypeError || (err instanceof Error && err.message.includes('turn'))) {
            // This should not happen since we set activeColor above
            throw err;
          }
          // If getLegalMoves returns empty or throws for other reasons, skip
        }
      }
    }
  }

  return allMoves;
}