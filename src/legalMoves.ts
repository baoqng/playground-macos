import {
  GameState,
  PieceColor,
  Position,
  Move,
  Board,
  Piece,
  PieceType,
  BOARD_SIZE,
} from './types';
import { getRawMoves } from './moveGeneration';
import { isKingInCheck, findKingPosition, isSquareAttacked } from './checkDetection';
import { getEnPassantMoves, getCastlingMoves, isPromotionMove } from './specialMoves';

function simulateMove(board: Board, move: Move): Board {
  const newBoard: Board = board.map((row) => row.slice());

  const { from, to, isEnPassant, isCastling, isPromotion, promotionPiece } = move;

  const piece = newBoard[from.row][from.col];

  // Move piece
  newBoard[to.row][to.col] = piece;
  newBoard[from.row][from.col] = null;

  // Handle en passant captured pawn removal
  if (isEnPassant === true) {
    const capturedPawnRow = from.row;
    const capturedPawnCol = to.col;
    newBoard[capturedPawnRow][capturedPawnCol] = null;
  }

  // Handle castling: move rook as well
  if (isCastling === true && piece !== null) {
    const backRank = from.row;
    if (to.col === 6) {
      // Kingside
      const rook = newBoard[backRank][7];
      newBoard[backRank][5] = rook;
      newBoard[backRank][7] = null;
    } else if (to.col === 2) {
      // Queenside
      const rook = newBoard[backRank][0];
      newBoard[backRank][3] = rook;
      newBoard[backRank][0] = null;
    }
  }

  // Handle promotion
  if (isPromotion === true && piece !== null) {
    const promType: PieceType = promotionPiece !== undefined ? promotionPiece : 'queen';
    newBoard[to.row][to.col] = { type: promType, color: piece.color };
  }

  return newBoard;
}

function isAdjacentToEnemyKing(board: Board, pos: Position, color: PieceColor): boolean {
  const enemyColor: PieceColor = color === 'white' ? 'black' : 'white';
  const deltas = [-1, 0, 1];
  for (const dr of deltas) {
    for (const dc of deltas) {
      if (dr === 0 && dc === 0) continue;
      const r = pos.row + dr;
      const c = pos.col + dc;
      if (r >= 0 && r < BOARD_SIZE && c >= 0 && c < BOARD_SIZE) {
        const p = board[r][c];
        if (p !== null && p !== undefined && p.type === 'king' && p.color === enemyColor) {
          return true;
        }
      }
    }
  }
  return false;
}

function doesMoveLeaveSelfInCheck(gameState: GameState, move: Move): boolean {
  const simulatedBoard = simulateMove(gameState.board, move);
  const piece = gameState.board[move.from.row][move.from.col];
  if (piece === null || piece === undefined) {
    return true;
  }
  const color = piece.color;

  // Find king position on simulated board
  let kingPos: Position | null = null;
  try {
    kingPos = findKingPosition(simulatedBoard, color);
  } catch {
    // King not found — treat as in check (should not happen in valid game)
    return true;
  }

  if (kingPos === null || kingPos === undefined) {
    return true;
  }

  // Check if king is adjacent to enemy king (this check may not be covered by isSquareAttacked)
  if (piece.type === 'king') {
    if (isAdjacentToEnemyKing(simulatedBoard, kingPos, color)) {
      return true;
    }
  }

  return isSquareAttacked(simulatedBoard, kingPos, color === 'white' ? 'black' : 'white');
}

export function getLegalMoves(gameState: GameState, position: Position): Move[] {
  if (gameState === null || gameState === undefined) {
    throw new TypeError('gameState must be a valid GameState object');
  }
  if (position === null || position === undefined) {
    throw new TypeError('position must be a valid Position object');
  }
  if (typeof position.row !== 'number' || typeof position.col !== 'number') {
    throw new TypeError('position.row and position.col must be numbers');
  }

  const { board, currentTurn } = gameState;

  // If the game is already over, no legal moves
  if ((gameState as any).status === 'checkmate' || (gameState as any).status === 'stalemate') {
    return [];
  }

  const piece: Piece | null = board[position.row] !== undefined
    ? board[position.row][position.col] ?? null
    : null;

  if (piece === null) {
    return [];
  }

  // Guard: reject moves where piece color !== currentTurn
  if (piece.color !== currentTurn) {
    return [];
  }

  const pseudoLegalMoves: Move[] = [];

  // Raw moves from move generation
  const rawDestinations: Position[] = getRawMoves(board, position);

  for (const dest of rawDestinations) {
    const targetPiece = board[dest.row] !== undefined
      ? board[dest.row][dest.col] ?? null
      : null;

    const isPromo = isPromotionMove(piece, dest.row);

    const move: Move = {
      from: { row: position.row, col: position.col },
      to: { row: dest.row, col: dest.col },
      capturedPiece: targetPiece,
      isEnPassant: false,
      isCastling: false,
      isPromotion: isPromo,
      promotionPiece: isPromo ? 'queen' : undefined,
    };

    pseudoLegalMoves.push(move);
  }

  // En passant moves
  const enPassantMoves: Move[] = getEnPassantMoves(gameState, position);
  for (const ep of enPassantMoves) {
    pseudoLegalMoves.push(ep);
  }

  // Castling moves (only relevant when piece is king)
  if (piece.type === 'king') {
    const castlingMoves: Move[] = getCastlingMoves(gameState);
    for (const cm of castlingMoves) {
      // Only include castling moves that originate from this position
      if (cm.from.row === position.row && cm.from.col === position.col) {
        pseudoLegalMoves.push(cm);
      }
    }
  }

  // Filter: remove moves that leave own king in check
  const legalMoves: Move[] = [];
  for (const move of pseudoLegalMoves) {
    if (!doesMoveLeaveSelfInCheck(gameState, move)) {
      legalMoves.push(move);
    }
  }

  return legalMoves;
}

export function getAllLegalMoves(gameState: GameState, color: PieceColor): Move[] {
  if (gameState === null || gameState === undefined) {
    throw new TypeError('gameState must be a valid GameState object');
  }
  if (color !== 'white' && color !== 'black') {
    throw new TypeError('color must be "white" or "black"');
  }

  const { board } = gameState;
  const allMoves: Move[] = [];

  // If the game is already over, no legal moves
  if ((gameState as any).status === 'checkmate' || (gameState as any).status === 'stalemate') {
    return [];
  }

  // Temporarily set currentTurn to the requested color so getLegalMoves doesn't reject pieces
  const adjustedGameState: GameState = {
    ...gameState,
    currentTurn: color,
  };

  for (let row = 0; row < BOARD_SIZE; row++) {
    for (let col = 0; col < BOARD_SIZE; col++) {
      const piece = board[row] !== undefined ? board[row][col] ?? null : null;
      if (piece !== null && piece.color === color) {
        const position: Position = { row, col };
        const moves = getLegalMoves(adjustedGameState, position);
        for (const move of moves) {
          allMoves.push(move);
        }
      }
    }
  }

  return allMoves;
}