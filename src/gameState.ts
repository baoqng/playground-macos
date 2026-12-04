// bloom-deps:
import { Color, PieceType, Piece, Position, Move, BoardState, GameStatus, CastlingRights, GameState } from './types';
import { cloneBoard, cloneGameState } from './boardSetup';
import { getPseudoLegalMoves } from './moveGeneration';
import { getSpecialMoves } from './specialMoves';
import { isKingInCheck, filterLegalMoves, findKingPosition } from './checkDetection';

const maxTotal = 1000;

export function getAllLegalMoves(state: GameState): Move[] {
  if (typeof state !== 'object' || state === null) {
    throw new TypeError('state must be a GameState object');
  }
  const moves: Move[] = [];
  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 8; col++) {
      const piece = state.board[row][col];
      if (piece && piece.color === state.turn) {
        const position: Position = { row, col };
        const pieceMoves = getLegalMovesForPiece(state, position);
        moves.push(...pieceMoves);
      }
    }
  }
  return moves;
}

export function getLegalMovesForPiece(state: GameState, position: Position): Move[] {
  if (typeof state !== 'object' || state === null) {
    throw new TypeError('state must be a GameState object');
  }
  if (typeof position !== 'object' || position === null) {
    throw new TypeError('position must be a Position object');
  }
  const { row, col } = position;
  if (typeof row !== 'number' || typeof col !== 'number') {
    throw new TypeError('position row and col must be numbers');
  }
  if (row < 0 || row > 7 || col < 0 || col > 7) {
    throw new Error('position is out of bounds');
  }
  const piece = state.board[row][col];
  if (!piece) return [];
  if (piece.color !== state.turn) return [];

  const pseudoMoves = getPseudoLegalMoves(state.board, position);
  const specialMoves = getSpecialMoves(state, position);
  const allMoves = [...pseudoMoves, ...specialMoves];
  return filterLegalMoves(state, allMoves);
}

function applyMoveToBoard(board: BoardState, move: Move): BoardState {
  const newBoard = cloneBoard(board);
  const { from, to, piece } = move;

  newBoard[from.row][from.col] = null;

  if (move.isEnPassant) {
    const capturedPawnRow = piece.color === Color.White ? to.row + 1 : to.row - 1;
    newBoard[capturedPawnRow][to.col] = null;
  }

  if (move.isCastling) {
    const rookFromCol = move.castlingSide === 'kingside' ? 7 : 0;
    const rookToCol = move.castlingSide === 'kingside' ? 5 : 3;
    const rookRow = from.row;
    const rook = newBoard[rookRow][rookFromCol];
    newBoard[rookRow][rookFromCol] = null;
    if (rook) {
      newBoard[rookRow][rookToCol] = rook;
    }
  }

  if (move.isPromotion && move.promotionPiece) {
    newBoard[to.row][to.col] = { type: move.promotionPiece, color: piece.color };
  } else {
    newBoard[to.row][to.col] = piece;
  }

  return newBoard;
}

function updateCastlingRights(rights: CastlingRights, move: Move): CastlingRights {
  const newRights = { ...rights };
  const { from, piece } = move;

  if (piece.type === PieceType.King) {
    if (piece.color === Color.White) {
      newRights.whiteKingside = false;
      newRights.whiteQueenside = false;
    } else {
      newRights.blackKingside = false;
      newRights.blackQueenside = false;
    }
  }

  if (piece.type === PieceType.Rook) {
    if (piece.color === Color.White) {
      if (from.row === 7 && from.col === 7) newRights.whiteKingside = false;
      if (from.row === 7 && from.col === 0) newRights.whiteQueenside = false;
    } else {
      if (from.row === 0 && from.col === 7) newRights.blackKingside = false;
      if (from.row === 0 && from.col === 0) newRights.blackQueenside = false;
    }
  }

  // If a rook is captured on its starting square, revoke rights
  const { to } = move;
  if (move.captured && move.captured.type === PieceType.Rook) {
    if (to.row === 7 && to.col === 7) newRights.whiteKingside = false;
    if (to.row === 7 && to.col === 0) newRights.whiteQueenside = false;
    if (to.row === 0 && to.col === 7) newRights.blackKingside = false;
    if (to.row === 0 && to.col === 0) newRights.blackQueenside = false;
  }

  return newRights;
}

export function makeMove(state: GameState, move: Move): GameState {
  if (typeof state !== 'object' || state === null) {
    throw new TypeError('state must be a GameState object');
  }
  if (typeof move !== 'object' || move === null) {
    throw new TypeError('move must be a Move object');
  }

  const { from, to, piece } = move;
  if (!piece) throw new Error('move must have a piece');
  if (piece.color !== state.turn) {
    throw new Error(`It is ${state.turn}'s turn, but move piece color is ${piece.color}`);
  }

  const newBoard = applyMoveToBoard(state.board, move);
  const newCastlingRights = updateCastlingRights(state.castlingRights, move);

  let enPassantTarget: Position | null = null;
  if (move.isDoublePawnPush) {
    const epRow = piece.color === Color.White ? from.row - 1 : from.row + 1;
    enPassantTarget = { row: epRow, col: from.col };
  }

  const capturedPieces = [...state.capturedPieces];
  if (move.captured) {
    capturedPieces.push(move.captured);
  }

  const isCapture = !!move.captured || !!move.isEnPassant;
  const isPawnMove = piece.type === PieceType.Pawn;
  const halfMoveClock = (isCapture || isPawnMove) ? 0 : state.halfMoveClock + 1;

  const nextTurn = state.turn === Color.White ? Color.Black : Color.White;
  const fullMoveNumber = state.turn === Color.Black ? state.fullMoveNumber + 1 : state.fullMoveNumber;

  const moveHistory = [...state.moveHistory, move];

  const positionKey = getBoardPositionKey(newBoard, nextTurn, newCastlingRights, enPassantTarget);
  const positionHistory = [...(state as any)._positionHistory ?? [], positionKey];

  const newState: GameState & { _positionHistory?: string[] } = {
    board: newBoard,
    turn: nextTurn,
    moveHistory,
    capturedPieces,
    castlingRights: newCastlingRights,
    enPassantTarget,
    halfMoveClock,
    fullMoveNumber,
    status: GameStatus.Active,
    _positionHistory: positionHistory,
  };

  newState.status = computeGameStatus(newState);

  return newState;
}

function getBoardPositionKey(
  board: BoardState,
  turn: Color,
  castlingRights: CastlingRights,
  enPassantTarget: Position | null
): string {
  const boardStr = board.map(row =>
    row.map(piece => piece ? `${piece.color[0]}${piece.type[0]}` : '--').join(',')
  ).join('|');
  const castleStr = `${castlingRights.whiteKingside ? 'K' : ''}${castlingRights.whiteQueenside ? 'Q' : ''}${castlingRights.blackKingside ? 'k' : ''}${castlingRights.blackQueenside ? 'q' : ''}`;
  const epStr = enPassantTarget ? `${enPassantTarget.row},${enPassantTarget.col}` : '-';
  return `${boardStr}:${turn}:${castleStr}:${epStr}`;
}

function computeGameStatus(state: GameState): GameStatus {
  if (isFiftyMoveRule(state)) return GameStatus.Draw;
  if (isInsufficientMaterial(state.board)) return GameStatus.Draw;
  if (isThreefoldRepetition(state)) return GameStatus.Draw;

  const legalMoves = getAllLegalMoves(state);
  const inCheck = isKingInCheck(state.board, state.turn);

  if (legalMoves.length === 0) {
    if (inCheck) return GameStatus.Checkmate;
    return GameStatus.Stalemate;
  }

  if (inCheck) return GameStatus.Check;

  return GameStatus.Active;
}

export function getGameStatus(state: GameState): GameStatus {
  if (typeof state !== 'object' || state === null) {
    throw new TypeError('state must be a GameState object');
  }
  return computeGameStatus(state);
}

export function isInsufficientMaterial(board: BoardState): boolean {
  if (typeof board !== 'object' || board === null) {
    throw new TypeError('board must be a BoardState');
  }

  const pieces: Piece[] = [];
  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 8; col++) {
      const piece = board[row][col];
      if (piece) pieces.push(piece);
    }
  }

  // King vs King
  if (pieces.length === 2) return true;

  // King + minor piece vs King
  if (pieces.length === 3) {
    const minorPieces = pieces.filter(p =>
      p.type === PieceType.Bishop || p.type === PieceType.Knight
    );
    if (minorPieces.length === 1) return true;
  }

  // King + Bishop vs King + Bishop (same color bishops)
  if (pieces.length === 4) {
    const whitePieces = pieces.filter(p => p.color === Color.White);
    const blackPieces = pieces.filter(p => p.color === Color.Black);
    if (
      whitePieces.length === 2 &&
      blackPieces.length === 2 &&
      whitePieces.some(p => p.type === PieceType.Bishop) &&
      blackPieces.some(p => p.type === PieceType.Bishop)
    ) {
      const whiteBishopPos = getBishopPosition(board, Color.White);
      const blackBishopPos = getBishopPosition(board, Color.Black);
      if (whiteBishopPos && blackBishopPos) {
        const whiteBishopColor = (whiteBishopPos.row + whiteBishopPos.col) % 2;
        const blackBishopColor = (blackBishopPos.row + blackBishopPos.col) % 2;
        if (whiteBishopColor === blackBishopColor) return true;
      }
    }

    // King + 2 Knights vs King
    const knights = pieces.filter(p => p.type === PieceType.Knight);
    if (knights.length === 2 && knights[0].color === knights[1].color) {
      return true;
    }
  }

  return false;
}

function getBishopPosition(board: BoardState, color: Color): Position | null {
  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 8; col++) {
      const piece = board[row][col];
      if (piece && piece.type === PieceType.Bishop && piece.color === color) {
        return { row, col };
      }
    }
  }
  return null;
}

export function isThreefoldRepetition(state: GameState): boolean {
  if (typeof state !== 'object' || state === null) {
    throw new TypeError('state must be a GameState object');
  }

  const stateWithHistory = state as GameState & { _positionHistory?: string[] };
  const positionHistory = stateWithHistory._positionHistory;

  if (!positionHistory || positionHistory.length === 0) return false;

  const counts = new Map<string, number>();
  for (const key of positionHistory) {
    const count = (counts.get(key) ?? 0) + 1;
    counts.set(key, count);
    if (count >= 3) return true;
  }

  return false;
}

export function isFiftyMoveRule(state: GameState): boolean {
  if (typeof state !== 'object' || state === null) {
    throw new TypeError('state must be a GameState object');
  }
  const total = state.halfMoveClock;
  return total >= 100 && total <= maxTotal;
}