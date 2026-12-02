import {
  Board,
  GameState,
  Move,
  MoveType,
  Piece,
  PieceColor,
  PieceType,
  Position,
  Square,
} from './types';
import { cloneBoard, getPieceAt, isInBounds, positionsEqual, setPieceAt } from './boardUtils';
import { generatePseudoLegalMoves } from './moveGeneration';
import { generateCastlingMoves, generateEnPassantMoves } from './specialMoves';

function findKing(board: Board, color: PieceColor): Position | null {
  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 8; col++) {
      const piece = board[row][col];
      if (piece && piece.type === PieceType.King && piece.color === color) {
        return { row, col };
      }
    }
  }
  return null;
}

function isSquareAttackedByPawn(board: Board, pos: Position, attackerColor: PieceColor): boolean {
  const direction = attackerColor === PieceColor.White ? 1 : -1;
  const attackFromRow = pos.row + direction;

  if (attackFromRow < 0 || attackFromRow > 7) return false;

  for (const colOffset of [-1, 1]) {
    const attackFromCol = pos.col + colOffset;
    if (attackFromCol < 0 || attackFromCol > 7) continue;
    const square = board[attackFromRow][attackFromCol];
    if (square && square.type === PieceType.Pawn && square.color === attackerColor) {
      return true;
    }
  }
  return false;
}

function isSquareAttackedByKnight(board: Board, pos: Position, attackerColor: PieceColor): boolean {
  const knightMoves = [
    { row: -2, col: -1 }, { row: -2, col: 1 },
    { row: -1, col: -2 }, { row: -1, col: 2 },
    { row: 1, col: -2 },  { row: 1, col: 2 },
    { row: 2, col: -1 },  { row: 2, col: 1 },
  ];
  for (const offset of knightMoves) {
    const r = pos.row + offset.row;
    const c = pos.col + offset.col;
    if (r < 0 || r > 7 || c < 0 || c > 7) continue;
    const square = board[r][c];
    if (square && square.type === PieceType.Knight && square.color === attackerColor) {
      return true;
    }
  }
  return false;
}

function isSquareAttackedByKing(board: Board, pos: Position, attackerColor: PieceColor): boolean {
  for (let dr = -1; dr <= 1; dr++) {
    for (let dc = -1; dc <= 1; dc++) {
      if (dr === 0 && dc === 0) continue;
      const r = pos.row + dr;
      const c = pos.col + dc;
      if (r < 0 || r > 7 || c < 0 || c > 7) continue;
      const square = board[r][c];
      if (square && square.type === PieceType.King && square.color === attackerColor) {
        return true;
      }
    }
  }
  return false;
}

function isSquareAttackedBySlider(
  board: Board,
  pos: Position,
  attackerColor: PieceColor,
  directions: Array<{ row: number; col: number }>,
  validTypes: PieceType[]
): boolean {
  for (const dir of directions) {
    let r = pos.row + dir.row;
    let c = pos.col + dir.col;
    while (r >= 0 && r <= 7 && c >= 0 && c <= 7) {
      const square = board[r][c];
      if (square) {
        if (square.color === attackerColor && validTypes.includes(square.type)) {
          return true;
        }
        break;
      }
      r += dir.row;
      c += dir.col;
    }
  }
  return false;
}

function isSquareAttackedBy(board: Board, pos: Position, attackerColor: PieceColor): boolean {
  if (isSquareAttackedByPawn(board, pos, attackerColor)) return true;
  if (isSquareAttackedByKnight(board, pos, attackerColor)) return true;
  if (isSquareAttackedByKing(board, pos, attackerColor)) return true;

  const diagonalDirs = [
    { row: -1, col: -1 }, { row: -1, col: 1 },
    { row: 1, col: -1 },  { row: 1, col: 1 },
  ];
  if (isSquareAttackedBySlider(board, pos, attackerColor, diagonalDirs, [PieceType.Bishop, PieceType.Queen])) {
    return true;
  }

  const straightDirs = [
    { row: -1, col: 0 }, { row: 1, col: 0 },
    { row: 0, col: -1 }, { row: 0, col: 1 },
  ];
  if (isSquareAttackedBySlider(board, pos, attackerColor, straightDirs, [PieceType.Rook, PieceType.Queen])) {
    return true;
  }

  return false;
}

export function isKingInCheck(board: Board, color: PieceColor): boolean {
  const kingPos = findKing(board, color);
  if (!kingPos) return false;

  const opponentColor = color === PieceColor.White ? PieceColor.Black : PieceColor.White;
  return isSquareAttackedBy(board, kingPos, opponentColor);
}

function applyMoveToBoard(board: Board, move: Move): Board {
  const newBoard = cloneBoard(board);

  newBoard[move.from.row][move.from.col] = null;

  let pieceToPlace: Piece = move.piece;
  if (move.promotionPiece) {
    pieceToPlace = { type: move.promotionPiece, color: move.piece.color };
  }

  newBoard[move.to.row][move.to.col] = pieceToPlace;

  if (move.moveType === MoveType.EnPassant) {
    const capturedPawnRow = move.piece.color === PieceColor.White
      ? move.to.row + 1
      : move.to.row - 1;
    newBoard[capturedPawnRow][move.to.col] = null;
  }

  if (move.moveType === MoveType.CastleKingside) {
    const row = move.from.row;
    const rook = newBoard[row][7];
    newBoard[row][7] = null;
    newBoard[row][5] = rook;
  }

  if (move.moveType === MoveType.CastleQueenside) {
    const row = move.from.row;
    const rook = newBoard[row][0];
    newBoard[row][0] = null;
    newBoard[row][3] = rook;
  }

  return newBoard;
}

export function wouldMoveExposeCheck(gameState: GameState, move: Move): boolean {
  const newBoard = applyMoveToBoard(gameState.board, move);
  return isKingInCheck(newBoard, move.piece.color);
}

function isCastlingMoveSafe(gameState: GameState, move: Move): boolean {
  const { board } = gameState;
  const color = move.piece.color;
  const opponentColor = color === PieceColor.White ? PieceColor.Black : PieceColor.White;
  const row = move.from.row;

  if (isSquareAttackedBy(board, { row, col: move.from.col }, opponentColor)) {
    return false;
  }

  if (move.moveType === MoveType.CastleKingside) {
    if (isSquareAttackedBy(board, { row, col: 5 }, opponentColor)) return false;
    if (isSquareAttackedBy(board, { row, col: 6 }, opponentColor)) return false;
  }

  if (move.moveType === MoveType.CastleQueenside) {
    if (isSquareAttackedBy(board, { row, col: 3 }, opponentColor)) return false;
    if (isSquareAttackedBy(board, { row, col: 2 }, opponentColor)) return false;
  }

  return true;
}

export function filterLegalMoves(gameState: GameState, moves: Move[]): Move[] {
  if (!Array.isArray(moves)) {
    throw new TypeError('moves must be an array');
  }

  const legalMoves: Move[] = [];

  for (const move of moves) {
    if (
      move.moveType === MoveType.CastleKingside ||
      move.moveType === MoveType.CastleQueenside
    ) {
      if (!isCastlingMoveSafe(gameState, move)) continue;
    }

    if (!wouldMoveExposeCheck(gameState, move)) {
      legalMoves.push(move);
    }
  }

  return legalMoves;
}

export function getAllLegalMoves(gameState: GameState, color: PieceColor): Move[] {
  if (!gameState || typeof gameState !== 'object') {
    throw new TypeError('gameState must be a valid GameState object');
  }
  if (color !== PieceColor.White && color !== PieceColor.Black) {
    throw new TypeError('color must be a valid PieceColor');
  }

  const { board } = gameState;
  const pseudoLegalMoves: Move[] = [];

  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 8; col++) {
      const piece = board[row][col];
      if (!piece || piece.color !== color) continue;

      const position: Position = { row, col };

      const pieceMoves = generatePseudoLegalMoves(board, position, piece);
      pseudoLegalMoves.push(...pieceMoves);

      if (piece.type === PieceType.Pawn) {
        const enPassantMoves = generateEnPassantMoves(gameState, position, piece);
        pseudoLegalMoves.push(...enPassantMoves);
      }
    }
  }

  const castlingMoves = generateCastlingMoves(gameState);
  const colorCastlingMoves = castlingMoves.filter(m => m.piece.color === color);
  pseudoLegalMoves.push(...colorCastlingMoves);

  return filterLegalMoves(gameState, pseudoLegalMoves);
}